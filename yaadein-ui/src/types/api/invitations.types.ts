import type { InviteData, StoryContent } from '@/assets/templates/core/types';

export type InvitationStatus = 'draft' | 'pending_payment' | 'published' | 'unpublished';

export type InviteLanguage = InviteData['language'];

/**
 * The text body of an invitation, in the shape the API accepts and stores.
 *
 * It is `InviteData` minus what the server does not take from the client: the language
 * (a separate field), the portrait URL (photos go through the asset endpoints and are
 * referenced by id), the audio file URL, and the gallery event slug and PIN (the API
 * fills those in from the linked event).
 */
export interface InviteContent
  extends Omit<InviteData, 'language' | 'honorees' | 'yaadeinGallery' | 'audio' | 'story'> {
  honorees: Omit<InviteData['honorees'], 'photoUrl'>;
  yaadeinGallery: Omit<InviteData['yaadeinGallery'], 'eventSlug' | 'guestPin'>;
  audio: Pick<InviteData['audio'], 'enabled' | 'trackLabel' | 'presetId'>;
  story?: StoryContent & { galleryAssetIds?: string[] };
}

/** What a visitor of the public page gets: the API adds the linked event's slug and PIN. */
export interface PublicInviteContent extends Omit<InviteContent, 'yaadeinGallery'> {
  yaadeinGallery: InviteContent['yaadeinGallery'] & { eventSlug: string; guestPin?: string };
}

/** Public URLs of the uploaded photos that the content points to. */
export interface InvitationAssetUrls {
  photoUrl: string | null;
  galleryUrls: string[];
}

export interface InvitationListItem {
  id: string;
  templateId: string;
  slug: string | null;
  status: InvitationStatus;
  language: InviteLanguage;
  eventDate: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface Invitation extends InvitationListItem {
  eventId: string | null;
  showGalleryPin: boolean;
  updatedAt: string;
  /** `null` for a new draft that has no content yet. */
  content: InviteContent | null;
  assets: InvitationAssetUrls;
}

export interface PublicInvitation {
  templateId: string;
  slug: string;
  language: InviteLanguage;
  expiresAt: string | null;
  content: PublicInviteContent;
  assets: InvitationAssetUrls;
  galleryEventSlug: string | null;
  galleryPin: string | null;
}

export interface CreateInvitationPayload {
  templateId: string;
  language?: InviteLanguage;
  content?: InviteContent;
}

/** Only the fields that are present are changed. `null` clears the date or the event link. */
export interface UpdateInvitationPayload {
  content?: InviteContent;
  language?: InviteLanguage;
  eventDate?: string | null;
  eventId?: string | null;
  showGalleryPin?: boolean;
}

export interface SlugCheck {
  slug: string;
  available: boolean;
  reason?: string | null;
}

export type InvitationAssetKind = 'portrait' | 'gallery';

export interface InvitationAsset {
  id: string;
  kind: InvitationAssetKind;
  url: string;
  width: number;
  height: number;
}
