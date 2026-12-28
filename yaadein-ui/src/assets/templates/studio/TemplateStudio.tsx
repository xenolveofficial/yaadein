"use client";

import React from "react";
import type { InviteData } from "../core/types";
import { InvitationEditorForm, type LinkedEventOption } from "./InvitationEditorForm";
import { InvitationPreviewPane } from "./InvitationPreviewPane";

export interface TemplateStudioProps {
  templateId: string;
  data: InviteData;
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

export function TemplateStudio({
  templateId,
  data,
  onChange,
  photoUrl,
  onUploadPortrait,
  onDeletePortrait,
  galleryUrls,
  onUploadGalleryPhoto,
  onDeleteGalleryPhoto,
  events,
  selectedEventId,
  onSelectEventId,
  showGalleryPin,
  onToggleShowGalleryPin,
  className,
}: TemplateStudioProps) {
  return (
    <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-start ${className ?? ""}`}>
      {/* Editor Form Column */}
      <div className="lg:col-span-7 space-y-6">
        <InvitationEditorForm
          data={data}
          templateId={templateId}
          onChange={onChange}
          photoUrl={photoUrl}
          onUploadPortrait={onUploadPortrait}
          onDeletePortrait={onDeletePortrait}
          galleryUrls={galleryUrls}
          onUploadGalleryPhoto={onUploadGalleryPhoto}
          onDeleteGalleryPhoto={onDeleteGalleryPhoto}
          events={events}
          selectedEventId={selectedEventId}
          onSelectEventId={onSelectEventId}
          showGalleryPin={showGalleryPin}
          onToggleShowGalleryPin={onToggleShowGalleryPin}
        />
      </div>

      {/* Live Preview Column */}
      <div className="lg:col-span-5 sticky top-20 flex justify-center">
        <InvitationPreviewPane templateId={templateId} data={data} />
      </div>
    </div>
  );
}
