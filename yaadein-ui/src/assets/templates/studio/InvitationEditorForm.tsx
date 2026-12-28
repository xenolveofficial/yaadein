"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Calendar,
  Clock,
  Globe,
  Heart,
  Image as ImageIcon,
  Info,
  Link as LinkIcon,
  MapPin,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  InviteData,
  LanguageCode,
  ItineraryItem,
  StoryHotel,
  StoryFaq,
  StoryDay,
} from "../core/types";
import { OPENING_VIDEO_PRESETS } from "../core/openingVideos";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";

export type EditorTab = "basics" | "honorees" | "venue" | "rsvp" | "gallery" | "story";

export interface LinkedEventOption {
  id: string;
  name: string;
  slug: string;
}

export interface InvitationEditorFormProps {
  data: InviteData;
  templateId: string;
  onChange: (updated: InviteData) => void;
  photoUrl?: string | null;
  onUploadPortrait?: (file: File) => Promise<void>;
  onDeletePortrait?: () => Promise<void>;
  galleryUrls?: string[];
  onUploadGalleryPhoto?: (file: File) => Promise<void>;
  onDeleteGalleryPhoto?: (index: number) => Promise<void>;
  events?: LinkedEventOption[];
  selectedEventId?: string | null;
  onSelectEventId?: (eventId: string | null) => void;
  showGalleryPin?: boolean;
  onToggleShowGalleryPin?: (showPin: boolean) => void;
  className?: string;
}

const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
];

function FieldLabel({
  label,
  htmlFor,
  hint,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-bold uppercase tracking-wider text-text-secondary"
      >
        {label}
      </label>
      {hint && <span className="text-[11px] text-text-muted">{hint}</span>}
    </div>
  );
}

export function InvitationEditorForm({
  data,
  templateId,
  onChange,
  photoUrl,
  onUploadPortrait,
  onDeletePortrait,
  galleryUrls = [],
  onUploadGalleryPhoto,
  onDeleteGalleryPhoto,
  events = [],
  selectedEventId,
  onSelectEventId,
  showGalleryPin = false,
  onToggleShowGalleryPin,
  className,
}: InvitationEditorFormProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>("basics");
  const [isUploadingPortrait, setIsUploadingPortrait] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  const hasStory = !!data.story;
  const isWedding = data.eventCategory === "wedding";

  const update = (updater: (prev: InviteData) => InviteData) => {
    onChange(updater(data));
  };

  const handlePortraitFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !onUploadPortrait) return;
    try {
      setIsUploadingPortrait(true);
      await onUploadPortrait(file);
    } finally {
      setIsUploadingPortrait(false);
    }
  };

  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !onUploadGalleryPhoto) return;
    try {
      setIsUploadingGallery(true);
      await onUploadGalleryPhoto(file);
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const tabs: { id: EditorTab; label: string }[] = [
    { id: "basics", label: "Basics & Date" },
    { id: "honorees", label: isWedding ? "Couple & Photo" : "Honoree & Photo" },
    { id: "venue", label: "Venue & Time" },
    { id: "rsvp", label: "RSVP & Schedule" },
    { id: "gallery", label: "Live Gallery" },
    ...(hasStory ? [{ id: "story" as EditorTab, label: "Story & Details" }] : []),
  ];

  return (
    <div className={cn("flex flex-col bg-surface-primary rounded-xl border border-border shadow-xs", className)}>
      {/* Tabs bar */}
      <div className="flex border-b border-border overflow-x-auto p-1.5 gap-1 bg-surface-secondary/50">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                active
                  ? "bg-brand-primary text-text-inverse shadow-xs"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* TAB 1: BASICS */}
        {activeTab === "basics" && (
          <div className="space-y-5">
            {/* Language Selector */}
            <div>
              <FieldLabel label="Invitation Language" hint="UI labels & fonts adapt automatically" />
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {LANGUAGE_OPTIONS.map((lang) => {
                  const active = data.language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => update((p) => ({ ...p, language: lang.code }))}
                      className={cn(
                        "flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition-all",
                        active
                          ? "border-brand-primary bg-brand-primary-subtle text-brand-primary font-bold shadow-xs"
                          : "border-border bg-surface-primary text-text-secondary hover:border-brand-primary/40 hover:text-text-primary"
                      )}
                    >
                      <span className="text-sm font-semibold">{lang.native}</span>
                      <span className="text-[10px] text-text-muted">{lang.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Event Primary Date */}
            <div>
              <FieldLabel
                label="Primary Event Date"
                htmlFor="primaryDateISO"
                hint="Used for countdown and live page expiry"
              />
              <div className="relative">
                <input
                  id="primaryDateISO"
                  type="date"
                  value={data.primaryDateISO ? data.primaryDateISO.slice(0, 10) : ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    update((p) => ({
                      ...p,
                      primaryDateISO: val,
                      displayDate: val
                        ? new Date(val).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })
                        : p.displayDate,
                    }));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            {/* Eyebrow / Occasion Tagline */}
            <div>
              <FieldLabel label="Occasion Header / Eyebrow" htmlFor="eyebrow" />
              <input
                id="eyebrow"
                type="text"
                value={data.eyebrow}
                onChange={(e) => update((p) => ({ ...p, eyebrow: e.target.value }))}
                placeholder="e.g. Together with our families"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            {/* Sacred Verse / Quote */}
            <div>
              <FieldLabel label="Sacred Verse / Quote (Optional)" htmlFor="sacredVerse" />
              <textarea
                id="sacredVerse"
                rows={2}
                value={data.sacredVerse ?? ""}
                onChange={(e) => update((p) => ({ ...p, sacredVerse: e.target.value || undefined }))}
                placeholder="e.g. In the name of God, the Most Gracious, the Most Merciful"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none"
              />
            </div>

            {/* Headline */}
            <div>
              <FieldLabel label="Main Headline" htmlFor="headline" />
              <input
                id="headline"
                type="text"
                value={data.headline}
                onChange={(e) => update((p) => ({ ...p, headline: e.target.value }))}
                placeholder="e.g. Wedding Celebration or Happy Birthday"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            {/* Subheadline */}
            <div>
              <FieldLabel label="Subheadline / Note" htmlFor="subheadline" />
              <input
                id="subheadline"
                type="text"
                value={data.subheadline}
                onChange={(e) => update((p) => ({ ...p, subheadline: e.target.value }))}
                placeholder="e.g. Join us for a weekend of love & celebrations"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            {/* Hosts Line */}
            <div>
              <FieldLabel label="Hosts / Family Line" htmlFor="hostsLine" />
              <input
                id="hostsLine"
                type="text"
                value={data.hostsLine}
                onChange={(e) => update((p) => ({ ...p, hostsLine: e.target.value }))}
                placeholder="e.g. Cordially invite you to the wedding of their children"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            {/* Opening Video Preset (if enabled) */}
            {data.openingVideo && (
              <div className="pt-2 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <FieldLabel label="Opening Video Animation" />
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-text-secondary">
                    <input
                      type="checkbox"
                      checked={data.openingVideo.enabled}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          openingVideo: {
                            ...p.openingVideo!,
                            enabled: e.target.checked,
                          },
                        }))
                      }
                      className="rounded border-border text-brand-primary focus:ring-brand-primary"
                    />
                    <span>Enable Opening Video</span>
                  </label>
                </div>
                {data.openingVideo.enabled && (
                  <select
                    value={data.openingVideo.videoId ?? "romantic-rose-petals"}
                    onChange={(e) =>
                      update((p) => ({
                        ...p,
                        openingVideo: {
                          ...p.openingVideo!,
                          videoId: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                  >
                    {OPENING_VIDEO_PRESETS.map((vid) => (
                      <option key={vid.id} value={vid.id}>
                        {vid.label} {vid.categories ? `(${vid.categories.join(", ")})` : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: HONOREES & PHOTO */}
        {activeTab === "honorees" && (
          <div className="space-y-5">
            {isWedding ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel label="Partner 1 Name" htmlFor="primaryName" />
                    <input
                      id="primaryName"
                      type="text"
                      value={data.honorees.primaryName}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          honorees: { ...p.honorees, primaryName: e.target.value },
                        }))
                      }
                      placeholder="e.g. Priya Sharma"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                  <div>
                    <FieldLabel label="Partner 1 Subtext / Parentage" htmlFor="primarySubtext" />
                    <input
                      id="primarySubtext"
                      type="text"
                      value={data.honorees.primarySubtext ?? ""}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          honorees: {
                            ...p.honorees,
                            primarySubtext: e.target.value || undefined,
                          },
                        }))
                      }
                      placeholder="e.g. Daughter of Mr. & Mrs. Sharma"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel label="Partner 2 Name" htmlFor="secondaryName" />
                    <input
                      id="secondaryName"
                      type="text"
                      value={data.honorees.secondaryName ?? ""}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          honorees: {
                            ...p.honorees,
                            secondaryName: e.target.value || undefined,
                          },
                        }))
                      }
                      placeholder="e.g. Rahul Kapoor"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                  <div>
                    <FieldLabel label="Partner 2 Subtext / Parentage" htmlFor="secondarySubtext" />
                    <input
                      id="secondarySubtext"
                      type="text"
                      value={data.honorees.secondarySubtext ?? ""}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          honorees: {
                            ...p.honorees,
                            secondarySubtext: e.target.value || undefined,
                          },
                        }))
                      }
                      placeholder="e.g. Son of Mr. & Mrs. Kapoor"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel label="Couple Monogram / Initials" htmlFor="monogram" />
                  <input
                    id="monogram"
                    type="text"
                    value={data.honorees.monogram ?? ""}
                    onChange={(e) =>
                      update((p) => ({
                        ...p,
                        honorees: { ...p.honorees, monogram: e.target.value || undefined },
                      }))
                    }
                    placeholder="e.g. P & R"
                    className="w-full max-w-xs px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel label="Birthday Person Name" htmlFor="primaryName" />
                    <input
                      id="primaryName"
                      type="text"
                      value={data.honorees.primaryName}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          honorees: { ...p.honorees, primaryName: e.target.value },
                        }))
                      }
                      placeholder="e.g. Aarav"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                  <div>
                    <FieldLabel label="Milestone / Turning Age" htmlFor="primarySubtext" />
                    <input
                      id="primarySubtext"
                      type="text"
                      value={data.honorees.primarySubtext ?? ""}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          honorees: {
                            ...p.honorees,
                            primarySubtext: e.target.value || undefined,
                          },
                        }))
                      }
                      placeholder="e.g. Turning 1st / 18th"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Portrait Photo Upload */}
            <div className="pt-4 border-t border-border">
              <FieldLabel
                label="Portrait Photo"
                hint="Used on portrait-style templates and video opening"
              />
              <div className="flex items-center gap-4 mt-2">
                {photoUrl ? (
                  <div className="relative h-24 w-24 rounded-xl overflow-hidden border border-border shrink-0 shadow-xs">
                    <Image
                      src={photoUrl}
                      alt="Portrait"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-xl border-2 border-dashed border-border bg-surface-secondary/60 flex flex-col items-center justify-center text-text-muted shrink-0">
                    <ImageIcon className="h-6 w-6" />
                    <span className="text-[10px] mt-1">No photo</span>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label className="inline-flex">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePortraitFile}
                      disabled={isUploadingPortrait}
                      className="sr-only"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      isLoading={isUploadingPortrait}
                      asChild
                    >
                      <span className="cursor-pointer">
                        <Upload className="h-3.5 w-3.5 mr-1.5" />
                        {photoUrl ? "Replace Photo" : "Upload Photo"}
                      </span>
                    </Button>
                  </label>
                  {photoUrl && onDeletePortrait && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeletePortrait()}
                      className="text-error hover:bg-error-subtle h-8 px-2.5 justify-start"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Remove
                    </Button>
                  )}
                  <p className="text-[11px] text-text-muted">
                    JPEG, PNG, or WebP up to 8 MB. Automatically resized & optimized.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: VENUE & TIME */}
        {activeTab === "venue" && (
          <div className="space-y-5">
            <div>
              <FieldLabel label="Venue Name" htmlFor="venueName" />
              <input
                id="venueName"
                type="text"
                value={data.venue.name}
                onChange={(e) =>
                  update((p) => ({
                    ...p,
                    venue: { ...p.venue, name: e.target.value },
                  }))
                }
                placeholder="e.g. The Taj Palace & Gardens"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Address Line 1" htmlFor="addressLine1" />
                <input
                  id="addressLine1"
                  type="text"
                  value={data.venue.addressLine1}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      venue: { ...p.venue, addressLine1: e.target.value },
                    }))
                  }
                  placeholder="e.g. 15 Heritage Palace Road"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
              <div>
                <FieldLabel label="City / Region" htmlFor="city" />
                <input
                  id="city"
                  type="text"
                  value={data.venue.city}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      venue: { ...p.venue, city: e.target.value },
                    }))
                  }
                  placeholder="e.g. Udaipur, Rajasthan"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            <div>
              <FieldLabel
                label="Google Maps Link"
                htmlFor="mapQueryOrUrl"
                hint="Allows guests to get instant directions"
              />
              <input
                id="mapQueryOrUrl"
                type="url"
                value={data.venue.mapQueryOrUrl}
                onChange={(e) =>
                  update((p) => ({
                    ...p,
                    venue: { ...p.venue, mapQueryOrUrl: e.target.value },
                  }))
                }
                placeholder="https://maps.google.com/..."
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Display Time Text" htmlFor="displayTime" />
                <input
                  id="displayTime"
                  type="text"
                  value={data.displayTime}
                  onChange={(e) => update((p) => ({ ...p, displayTime: e.target.value }))}
                  placeholder="e.g. 6:30 PM onwards"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
              <div>
                <FieldLabel label="Display Date Text (Formatted)" htmlFor="displayDate" />
                <input
                  id="displayDate"
                  type="text"
                  value={data.displayDate}
                  onChange={(e) => update((p) => ({ ...p, displayDate: e.target.value }))}
                  placeholder="e.g. Sunday, February 14, 2027"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RSVP & SCHEDULE */}
        {activeTab === "rsvp" && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-surface-secondary/70 border border-border space-y-3">
              <div className="flex items-center gap-2 text-brand-primary font-bold text-sm">
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Instant RSVP</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Guests tap the WhatsApp button on your invitation to send you a prefilled RSVP message.
              </p>

              <div>
                <FieldLabel
                  label="WhatsApp Phone Number"
                  htmlFor="whatsappNumber"
                  hint="Publicly accessible on invitation"
                />
                <input
                  id="whatsappNumber"
                  type="tel"
                  value={data.rsvp.whatsappNumber ?? ""}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      rsvp: {
                        ...p.rsvp,
                        whatsappNumber: e.target.value || undefined,
                      },
                    }))
                  }
                  placeholder="e.g. +91 9876543210 or 9876543210"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary font-mono"
                />
              </div>

              <div>
                <FieldLabel label="RSVP Deadline / Note" htmlFor="deadlineText" />
                <input
                  id="deadlineText"
                  type="text"
                  value={data.rsvp.deadlineText}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      rsvp: { ...p.rsvp, deadlineText: e.target.value },
                    }))
                  }
                  placeholder="e.g. Kindly respond by January 25th"
                  className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            {/* Itinerary Schedule Items */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <FieldLabel label="Schedule / Itinerary Events" />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      itinerary: [
                        ...p.itinerary,
                        {
                          id: `event-${Date.now()}`,
                          title: "Celebration",
                          date: p.displayDate || "",
                          time: "7:00 PM",
                          venueName: p.venue.name || "",
                          address: p.venue.addressLine1 || "",
                          mealOrDressNote: "Dinner and festivities",
                        },
                      ],
                    }))
                  }
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add Event
                </Button>
              </div>

              {data.itinerary.map((item, index) => (
                <div
                  key={item.id || index}
                  className="p-3.5 rounded-lg border border-border bg-surface-secondary/40 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-text-secondary">
                      Event #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        update((p) => ({
                          ...p,
                          itinerary: p.itinerary.filter((_, i) => i !== index),
                        }))
                      }
                      className="text-text-muted hover:text-error p-1 transition-colors"
                      title="Remove event"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        update((p) => ({
                          ...p,
                          itinerary: p.itinerary.map((it, i) =>
                            i === index ? { ...it, title: val } : it
                          ),
                        }));
                      }}
                      placeholder="Event Title (e.g. Sangeet / Reception)"
                      className="px-3 py-1.5 rounded-md border border-border bg-surface-primary text-xs"
                    />
                    <input
                      type="text"
                      value={item.time}
                      onChange={(e) => {
                        const val = e.target.value;
                        update((p) => ({
                          ...p,
                          itinerary: p.itinerary.map((it, i) =>
                            i === index ? { ...it, time: val } : it
                          ),
                        }));
                      }}
                      placeholder="Time (e.g. 7:00 PM)"
                      className="px-3 py-1.5 rounded-md border border-border bg-surface-primary text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={item.mealOrDressNote ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      update((p) => ({
                        ...p,
                        itinerary: p.itinerary.map((it, i) =>
                          i === index ? { ...it, mealOrDressNote: val || undefined } : it
                        ),
                      }));
                    }}
                    placeholder="Short description or attire note"
                    className="w-full px-3 py-1.5 rounded-md border border-border bg-surface-primary text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: YAADEIN LIVE GALLERY BRIDGE */}
        {activeTab === "gallery" && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-brand-primary-subtle/40 border border-brand-primary/20 space-y-3">
              <div className="flex items-center gap-2 text-brand-primary font-bold text-sm">
                <Sparkles className="h-4 w-4" />
                <span>Link Your Yaadein Photo Gallery</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Connect your active Yaadein event so guests can open your live photo sharing gallery directly from this digital invitation.
              </p>

              <div>
                <FieldLabel label="Select Your Active Event" />
                <select
                  value={selectedEventId ?? ""}
                  onChange={(e) => {
                    const id = e.target.value || null;
                    if (onSelectEventId) onSelectEventId(id);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  <option value="">No event linked (Disabled)</option>
                  {events.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.name} (/e/{evt.slug})
                    </option>
                  ))}
                </select>
              </div>

              {selectedEventId && (
                <div className="pt-2 border-t border-brand-primary/20 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-text-primary">
                      Display Guest PIN on Invitation
                    </span>
                    <span className="text-[11px] text-text-muted">
                      Shows the event PIN to guests directly on the live invitation page
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={showGalleryPin}
                    onChange={(e) => {
                      if (onToggleShowGalleryPin) {
                        onToggleShowGalleryPin(e.target.checked);
                      }
                    }}
                    className="h-4 w-4 rounded border-border text-brand-primary focus:ring-brand-primary"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: STORY (FOR CINEMATIC TEMPLATES) */}
        {activeTab === "story" && hasStory && data.story && (
          <div className="space-y-5">
            <div>
              <FieldLabel label="Women Dress Code & Attire" htmlFor="womenAttire" />
              <input
                id="womenAttire"
                type="text"
                value={data.story.womenAttire}
                onChange={(e) =>
                  update((p) => ({
                    ...p,
                    story: p.story ? { ...p.story, womenAttire: e.target.value } : undefined,
                  }))
                }
                placeholder="e.g. Formal evening gown or festive lehenga"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div>
              <FieldLabel label="Men Dress Code & Attire" htmlFor="menAttire" />
              <input
                id="menAttire"
                type="text"
                value={data.story.menAttire}
                onChange={(e) =>
                  update((p) => ({
                    ...p,
                    story: p.story ? { ...p.story, menAttire: e.target.value } : undefined,
                  }))
                }
                placeholder="e.g. Black tie tuxedo or traditional sherwani"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div>
              <FieldLabel label="Gift Note & Message" htmlFor="giftNote" />
              <textarea
                id="giftNote"
                rows={2}
                value={data.story.giftNote}
                onChange={(e) =>
                  update((p) => ({
                    ...p,
                    story: p.story ? { ...p.story, giftNote: e.target.value } : undefined,
                  }))
                }
                placeholder="e.g. Your presence is our greatest present"
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none"
              />
            </div>

            {/* Gallery Photos Upload (Up to 6) */}
            <div className="pt-2 border-t border-border">
              <div className="flex items-center justify-between mb-2">
                <FieldLabel
                  label={`Gallery Photos (${galleryUrls.length}/6)`}
                  hint="Polaroid fanned gallery photos"
                />
                {galleryUrls.length < 6 && onUploadGalleryPhoto && (
                  <label className="inline-flex">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleGalleryFile}
                      disabled={isUploadingGallery}
                      className="sr-only"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      isLoading={isUploadingGallery}
                      asChild
                    >
                      <span className="cursor-pointer">
                        <Upload className="h-3.5 w-3.5 mr-1.5" />
                        Add Photo
                      </span>
                    </Button>
                  </label>
                )}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-2">
                {galleryUrls.map((url, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-lg overflow-hidden border border-border group"
                  >
                    <Image
                      src={url}
                      alt={`Gallery ${i + 1}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    {onDeleteGalleryPhoto && (
                      <button
                        type="button"
                        onClick={() => onDeleteGalleryPhoto(i)}
                        className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete photo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
