import { api, type RequestOptions } from './client';
import type {
  CreateInvitationPayload,
  Invitation,
  InvitationAsset,
  InvitationAssetKind,
  InvitationListItem,
  PublicInvitation,
  SlugCheck,
  UpdateInvitationPayload,
} from '@/types/api/invitations.types';

/** An owner response as the API sends it. A new draft's `content` is an empty object. */
type OwnerResponse = Omit<Invitation, 'content'> & { content: Invitation['content'] | Record<string, never> };

/** A draft with no content yet comes back as `{}`; the editor gets `null` for it instead. */
export function mapInvitation(response: OwnerResponse): Invitation {
  const hasContent = response.content && Object.keys(response.content).length > 0;
  return {
    ...response,
    content: hasContent ? (response.content as Invitation['content']) : null,
  };
}

const base = '/api/v1/invitations';

const path = (id: string, suffix = '') => `${base}/${encodeURIComponent(id)}${suffix}`;

/**
 * Talks to the API's invitation endpoints. Paying goes through `paymentsService`, which
 * relays through the app's own route so the browser never sets an amount.
 */
export const invitationsService = {
  async create(payload: CreateInvitationPayload, options?: RequestOptions): Promise<Invitation> {
    return mapInvitation(await api.post<OwnerResponse>(base, payload, options));
  },

  list: (options?: RequestOptions) => api.get<InvitationListItem[]>(base, options),

  async get(id: string, options?: RequestOptions): Promise<Invitation> {
    return mapInvitation(await api.get<OwnerResponse>(path(id), options));
  },

  async update(
    id: string,
    payload: UpdateInvitationPayload,
    options?: RequestOptions
  ): Promise<Invitation> {
    return mapInvitation(await api.patch<OwnerResponse>(path(id), payload, options));
  },

  /**
   * Is the name free? Pass the invitation's own id so its current name counts as free.
   * The API limits how often this can be called; a 429 means "wait a moment".
   */
  checkSlug: (slug: string, invitationId?: string, options?: RequestOptions) =>
    api.get<SlugCheck>(`${base}/slug-check`, {
      ...options,
      params: { slug, invitationId },
    }),

  async setSlug(id: string, slug: string, options?: RequestOptions): Promise<Invitation> {
    return mapInvitation(await api.put<OwnerResponse>(path(id, '/slug'), { slug }, options));
  },

  /** A new portrait replaces the old one. The photo is not used until its id is saved in the content. */
  uploadAsset(
    id: string,
    kind: InvitationAssetKind,
    file: File,
    options?: RequestOptions
  ): Promise<InvitationAsset> {
    const form = new FormData();
    form.append('kind', kind);
    form.append('file', file);
    return api.post<InvitationAsset>(path(id, '/assets'), form, options);
  },

  async deleteAsset(id: string, assetId: string, options?: RequestOptions): Promise<void> {
    await api.delete(path(id, `/assets/${encodeURIComponent(assetId)}`), options);
  },

  /**
   * The public page. Needs no login; a 404 means unknown, unpublished, taken down or
   * expired, and the caller should show a not-found page for all four.
   */
  getPublic: (slug: string, options?: RequestOptions) =>
    api.get<PublicInvitation>(`${base}/public/${encodeURIComponent(slug)}`, {
      ...options,
      skipAuth: true,
    }),
};
