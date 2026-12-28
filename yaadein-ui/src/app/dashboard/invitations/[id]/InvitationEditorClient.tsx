"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  Globe,
  Lock,
  RefreshCw,
  Share2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import type { Invitation } from "@/types/api/invitations.types";
import type { EventCategory, InviteData, StoryContent } from "@/assets/templates/core/types";
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata";
import { buildThemeData } from "@/assets/templates/core/sampleData";
import { invitationsService } from "@/lib/api/invitations.service";
import { SLUG_REGEX } from "@/lib/schemas/invitation.schema";
import { siteConfig } from "@/lib/site";
import { InvitationEditorForm, type LinkedEventOption } from "@/assets/templates/studio/InvitationEditorForm";
import { InvitationPreviewPane } from "@/assets/templates/studio/InvitationPreviewPane";
import { InvitationCheckoutModal } from "@/components/organisms/invitations/InvitationCheckoutModal";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";

export interface InvitationEditorClientProps {
  initialInvitation: Invitation;
  events: LinkedEventOption[];
  userEmail?: string;
  userName?: string;
}

function sanitizeInviteDataForSave(data: InviteData) {
  const {
    language: _lang,
    honorees: { photoUrl: _pUrl, ...restHonorees },
    yaadeinGallery: { eventSlug: _eSlug, guestPin: _gPin, showPin: _sPin, ...restGallery },
    audio: { enabled, trackLabel, presetId },
    ...rest
  } = data;

  return {
    ...rest,
    honorees: restHonorees,
    yaadeinGallery: restGallery,
    audio: { enabled, trackLabel, presetId },
  };
}

export function InvitationEditorClient({
  initialInvitation,
  events,
  userEmail,
  userName,
}: InvitationEditorClientProps) {
  const router = useRouter();
  const [invitation, setInvitation] = useState<Invitation>(initialInvitation);

  const templateMeta = useMemo(() => {
    return (
      TEMPLATE_METADATA.find((t) => t.id === invitation.templateId) ??
      TEMPLATE_METADATA[0]
    );
  }, [invitation.templateId]);

  // Combine stored content and assets into full InviteData
  const [data, setData] = useState<InviteData>(() => {
    const fallback = buildThemeData(templateMeta.category, invitation.templateId);
    const content = invitation.content ?? fallback;

    return {
      ...fallback,
      ...content,
      language: invitation.language,
      primaryDateISO:
        invitation.eventDate ?? content.primaryDateISO ?? fallback.primaryDateISO,
      honorees: {
        ...fallback.honorees,
        ...content.honorees,
        photoUrl: invitation.assets.photoUrl || undefined,
      },
      yaadeinGallery: {
        ...fallback.yaadeinGallery,
        ...content.yaadeinGallery,
        showPin: invitation.showGalleryPin,
      },
      story: content.story
        ? {
            ...content.story,
            galleryUrls: invitation.assets.galleryUrls || [],
          }
        : fallback.story,
    };
  });

  // Slug & reservation state
  const [slugInput, setSlugInput] = useState<string>(invitation.slug ?? "");
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugStatus, setSlugStatus] = useState<{
    valid: boolean;
    available?: boolean;
    reason?: string;
  }>({
    valid: Boolean(invitation.slug),
    available: true,
  });

  // Saving state
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved" | "error">(
    "saved"
  );
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);

  const isPublished = invitation.status === "published";
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced autosave
  const performAutoSave = useCallback(
    async (currentData: InviteData, currentEventId: string | null, currentShowPin: boolean) => {
      setSaveStatus("saving");
      try {
        const payload = {
          content: sanitizeInviteDataForSave(currentData),
          language: currentData.language,
          eventDate: currentData.primaryDateISO || null,
          eventId: currentEventId,
          showGalleryPin: currentShowPin,
        };

        const updated = await invitationsService.update(invitation.id, payload);
        setInvitation(updated);
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error");
      }
    },
    [invitation.id]
  );

  const handleDataChange = useCallback(
    (updated: InviteData) => {
      setData(updated);
      setSaveStatus("unsaved");

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(() => {
        void performAutoSave(updated, invitation.eventId, invitation.showGalleryPin);
      }, 1500);
    },
    [invitation.eventId, invitation.showGalleryPin, performAutoSave]
  );

  // Slug availability check (debounced)
  const slugCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSlugChange = (raw: string) => {
    const nextSlug = raw.toLowerCase().trim().replace(/[^a-z0-9-]/g, "");
    setSlugInput(nextSlug);

    if (slugCheckTimeoutRef.current) {
      clearTimeout(slugCheckTimeoutRef.current);
    }

    if (!nextSlug) {
      setSlugStatus({ valid: false });
      return;
    }

    if (!SLUG_REGEX.test(nextSlug) || nextSlug.includes("--")) {
      setSlugStatus({
        valid: false,
        reason: "3-40 lowercase letters, numbers & single hyphens only",
      });
      return;
    }

    setSlugChecking(true);
    slugCheckTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await invitationsService.checkSlug(nextSlug, invitation.id);
        setSlugStatus({
          valid: true,
          available: res.available,
          reason: res.reason ?? (res.available ? undefined : "This URL is already taken"),
        });
      } catch {
        setSlugStatus({
          valid: true,
          available: true,
        });
      } finally {
        setSlugChecking(false);
      }
    }, 500);
  };

  const handleSaveSlug = async () => {
    if (!slugInput || !slugStatus.valid || !slugStatus.available) {
      return;
    }
    try {
      const updated = await invitationsService.setSlug(invitation.id, slugInput);
      setInvitation(updated);
      toast.success("Custom URL name saved!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to set URL name";
      toast.error(msg);
    }
  };

  // Image Upload / Delete handlers
  const handleUploadPortrait = async (file: File) => {
    try {
      const asset = await invitationsService.uploadAsset(invitation.id, "portrait", file);
      const updatedData: InviteData = {
        ...data,
        honorees: {
          ...data.honorees,
          photoUrl: asset.url,
          photoAssetId: asset.id,
        },
      };
      setData(updatedData);
      setInvitation((prev) => ({
        ...prev,
        assets: { ...prev.assets, photoUrl: asset.url },
      }));
      await performAutoSave(updatedData, invitation.eventId, invitation.showGalleryPin);
      toast.success("Portrait photo uploaded successfully");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.error(msg);
    }
  };

  const handleDeletePortrait = async () => {
    if (!data.honorees.photoAssetId) {
      setData((p) => ({
        ...p,
        honorees: { ...p.honorees, photoUrl: undefined, photoAssetId: undefined },
      }));
      return;
    }
    try {
      await invitationsService.deleteAsset(invitation.id, data.honorees.photoAssetId);
      const updatedData: InviteData = {
        ...data,
        honorees: { ...data.honorees, photoUrl: undefined, photoAssetId: undefined },
      };
      setData(updatedData);
      setInvitation((prev) => ({
        ...prev,
        assets: { ...prev.assets, photoUrl: null },
      }));
      await performAutoSave(updatedData, invitation.eventId, invitation.showGalleryPin);
      toast.success("Portrait photo removed");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete photo";
      toast.error(msg);
    }
  };

  const handleUploadGalleryPhoto = async (file: File) => {
    try {
      const asset = await invitationsService.uploadAsset(invitation.id, "gallery", file);
      const fallbackStory = buildThemeData(templateMeta.category, invitation.templateId).story;
      const currentStory: StoryContent = data.story || fallbackStory || {
        scheduleDays: [],
        womenAttire: "",
        menAttire: "",
        hotels: [],
        faqs: [],
        giftNote: "",
        directGiftDetails: "",
        chapters: {
          countdownEyebrow: "",
          countdownScript: "",
          countdownQuote: "",
          whereScript: "",
          venueBlurb: "",
          galleryScript: "",
          galleryQuote: "",
          scheduleScript: "",
          dressScript: "",
          dressSubtitle: "",
          stayScript: "",
          giftScript: "",
          faqScript: "",
          closingScript: "",
          closingNote: "",
        },
        galleryAssetIds: [],
        galleryUrls: [],
      };

      const updatedAssetIds = [...(currentStory.galleryAssetIds || []), asset.id];
      const updatedUrls = [...(currentStory.galleryUrls || []), asset.url];

      const updatedData: InviteData = {
        ...data,
        story: {
          ...currentStory,
          galleryAssetIds: updatedAssetIds,
          galleryUrls: updatedUrls,
        },
      };

      setData(updatedData);
      setInvitation((prev) => ({
        ...prev,
        assets: { ...prev.assets, galleryUrls: updatedUrls },
      }));
      await performAutoSave(updatedData, invitation.eventId, invitation.showGalleryPin);
      toast.success("Gallery photo uploaded");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gallery upload failed";
      toast.error(msg);
    }
  };

  const handleDeleteGalleryPhoto = async (index: number) => {
    if (!data.story?.galleryAssetIds) return;
    const assetId = data.story.galleryAssetIds[index];
    if (!assetId) return;

    try {
      await invitationsService.deleteAsset(invitation.id, assetId);
      const updatedAssetIds = data.story.galleryAssetIds.filter((_, i) => i !== index);
      const updatedUrls = (data.story.galleryUrls || []).filter((_, i) => i !== index);

      const updatedData: InviteData = {
        ...data,
        story: {
          ...data.story,
          galleryAssetIds: updatedAssetIds,
          galleryUrls: updatedUrls,
        },
      };

      setData(updatedData);
      setInvitation((prev) => ({
        ...prev,
        assets: { ...prev.assets, galleryUrls: updatedUrls },
      }));
      await performAutoSave(updatedData, invitation.eventId, invitation.showGalleryPin);
      toast.success("Gallery photo removed");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to remove photo";
      toast.error(msg);
    }
  };

  // Event link & PIN toggle
  const handleSelectEventId = (eventId: string | null) => {
    setInvitation((p) => ({ ...p, eventId }));
    void performAutoSave(data, eventId, invitation.showGalleryPin);
  };

  const handleToggleShowGalleryPin = (showGalleryPin: boolean) => {
    setInvitation((p) => ({ ...p, showGalleryPin }));
    setData((p) => ({
      ...p,
      yaadeinGallery: { ...p.yaadeinGallery, showPin: showGalleryPin },
    }));
    void performAutoSave(data, invitation.eventId, showGalleryPin);
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface-primary/95 backdrop-blur-sm px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild className="h-9 px-2 text-text-muted hover:text-text-primary">
              <Link href="/dashboard/invitations">
                <ArrowLeft className="h-4 w-4 mr-1" />
                All Invites
              </Link>
            </Button>
            <div className="h-4 w-px bg-border" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-base font-bold text-text-primary leading-tight">
                  {templateMeta.name}
                </h1>
                <Badge variant={isPublished ? "live" : "default"}>
                  {isPublished ? "Live" : "Draft"}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                {saveStatus === "saving" && <span>Saving changes...</span>}
                {saveStatus === "saved" && <span>All changes saved</span>}
                {saveStatus === "unsaved" && <span>Unsaved changes</span>}
                {saveStatus === "error" && <span className="text-error">Error autosaving</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isPublished && invitation.slug && (
              <Button variant="ghost" size="sm" asChild>
                <Link
                  href={`/i/${invitation.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="h-4 w-4" />
                  View Live
                </Link>
              </Button>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={() => setCheckoutModalOpen(true)}
              className="inline-flex items-center gap-1.5 shadow-sm font-bold"
            >
              {isPublished ? (
                <>
                  <Share2 className="h-4 w-4" />
                  Share Link
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Publish & Pay (₹1,499)
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Studio Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Custom URL Slug Card */}
        <div className="p-4 sm:p-5 rounded-xl border border-border bg-surface-primary shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-brand-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Custom Webpage URL
              </span>
            </div>
            <span className="text-[11px] text-text-muted">
              Live link: {siteConfig.url}/i/{slugInput || "your-custom-name"}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-text-muted font-mono">
                {siteConfig.url.replace(/^https?:\/\//, "")}/i/
              </div>
              <input
                type="text"
                value={slugInput}
                onChange={(e) => handleSlugChange(e.target.value)}
                onBlur={handleSaveSlug}
                placeholder="e.g. rahul-weds-priya"
                className="w-full pl-[150px] pr-8 py-2 rounded-lg border border-border bg-surface-secondary/40 text-text-primary text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
              {slugChecking && (
                <div className="absolute right-3 top-2.5">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-text-muted" />
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={
                slugChecking ||
                !slugInput ||
                !slugStatus.valid ||
                !slugStatus.available ||
                slugInput === invitation.slug
              }
              onClick={handleSaveSlug}
            >
              Reserve URL
            </Button>
          </div>

          {slugStatus.reason && (
            <p
              className={`text-xs ${
                slugStatus.available === false || !slugStatus.valid
                  ? "text-error"
                  : "text-text-muted"
              }`}
            >
              {slugStatus.reason}
            </p>
          )}
        </div>

        {/* Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Editor Form Column */}
          <div className="lg:col-span-7">
            <InvitationEditorForm
              data={data}
              templateId={invitation.templateId}
              onChange={handleDataChange}
              photoUrl={invitation.assets.photoUrl}
              onUploadPortrait={handleUploadPortrait}
              onDeletePortrait={handleDeletePortrait}
              galleryUrls={invitation.assets.galleryUrls}
              onUploadGalleryPhoto={handleUploadGalleryPhoto}
              onDeleteGalleryPhoto={handleDeleteGalleryPhoto}
              events={events}
              selectedEventId={invitation.eventId}
              onSelectEventId={handleSelectEventId}
              showGalleryPin={invitation.showGalleryPin}
              onToggleShowGalleryPin={handleToggleShowGalleryPin}
            />
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-5 sticky top-20 flex justify-center">
            <InvitationPreviewPane
              templateId={invitation.templateId}
              data={data}
            />
          </div>
        </div>
      </main>

      {/* Checkout / Share Modal */}
      <InvitationCheckoutModal
        open={checkoutModalOpen}
        onOpenChange={setCheckoutModalOpen}
        invitationId={invitation.id}
        slug={invitation.slug}
        templateName={templateMeta.name}
        isPublished={isPublished}
        userEmail={userEmail}
        userName={userName}
        onSuccess={() => {
          setInvitation((prev) => ({ ...prev, status: "published" }));
          router.refresh();
        }}
      />
    </div>
  );
}
