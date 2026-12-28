import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./client", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

import { api } from "./client";
import { invitationsService, mapInvitation } from "./invitations.service";

const apiMock = vi.mocked(api);

const owner = {
  id: "i1",
  templateId: "wedding-hindu-phere",
  slug: null,
  status: "draft" as const,
  language: "en" as const,
  eventDate: null,
  publishedAt: null,
  expiresAt: null,
  createdAt: "2026-12-28T00:00:00Z",
  updatedAt: "2026-12-28T00:00:00Z",
  eventId: null,
  showGalleryPin: false,
  assets: { photoUrl: null, galleryUrls: [] },
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("mapInvitation", () => {
  it("turns the empty content of a new draft into null", () => {
    expect(mapInvitation({ ...owner, content: {} }).content).toBeNull();
  });

  it("keeps real content as it is", () => {
    const content = { headline: "Priya & Arjun" } as never;
    expect(mapInvitation({ ...owner, content }).content).toBe(content);
  });

  it("leaves every other field alone", () => {
    const mapped = mapInvitation({ ...owner, content: {} });
    expect(mapped.id).toBe("i1");
    expect(mapped.assets).toEqual({ photoUrl: null, galleryUrls: [] });
  });
});

describe("invitationsService", () => {
  it("creates a draft and maps the response", async () => {
    apiMock.post.mockResolvedValue({ ...owner, content: {} });

    const result = await invitationsService.create({ templateId: "wedding-hindu-phere" });

    expect(apiMock.post).toHaveBeenCalledWith(
      "/api/v1/invitations",
      { templateId: "wedding-hindu-phere" },
      undefined
    );
    expect(result.content).toBeNull();
  });

  it("lists invitations", async () => {
    apiMock.get.mockResolvedValue([{ id: "i1" }]);
    expect(await invitationsService.list()).toEqual([{ id: "i1" }]);
    expect(apiMock.get).toHaveBeenCalledWith("/api/v1/invitations", undefined);
  });

  it("patches only what it is given", async () => {
    apiMock.patch.mockResolvedValue({ ...owner, content: {} });

    await invitationsService.update("i1", { eventDate: "2027-02-14", showGalleryPin: true });

    expect(apiMock.patch).toHaveBeenCalledWith(
      "/api/v1/invitations/i1",
      { eventDate: "2027-02-14", showGalleryPin: true },
      undefined
    );
  });

  it("can clear the event link with null", async () => {
    apiMock.patch.mockResolvedValue({ ...owner, content: {} });
    await invitationsService.update("i1", { eventId: null });
    expect(apiMock.patch.mock.calls[0][1]).toEqual({ eventId: null });
  });

  it("checks a name, passing the invitation's own id so its own name counts as free", async () => {
    apiMock.get.mockResolvedValue({ slug: "priya-arjun", available: true });

    await invitationsService.checkSlug("priya-arjun", "i1");

    const [url, options] = apiMock.get.mock.calls[0];
    expect(url).toBe("/api/v1/invitations/slug-check");
    expect(options).toMatchObject({ params: { slug: "priya-arjun", invitationId: "i1" } });
  });

  it("checks a name without an invitation id", async () => {
    apiMock.get.mockResolvedValue({ slug: "x", available: false });
    await invitationsService.checkSlug("x");
    expect(apiMock.get.mock.calls[0][1]).toMatchObject({ params: { slug: "x", invitationId: undefined } });
  });

  it("claims a name with PUT", async () => {
    apiMock.put.mockResolvedValue({ ...owner, slug: "priya-arjun", content: {} });

    const result = await invitationsService.setSlug("i1", "priya-arjun");

    expect(apiMock.put).toHaveBeenCalledWith("/api/v1/invitations/i1/slug", { slug: "priya-arjun" }, undefined);
    expect(result.slug).toBe("priya-arjun");
  });

  it("uploads a photo as multipart form data with its kind", async () => {
    apiMock.post.mockResolvedValue({ id: "a1", kind: "portrait", url: "u", width: 1, height: 1 });
    const file = new File([new Uint8Array(4)], "me.jpg", { type: "image/jpeg" });

    await invitationsService.uploadAsset("i1", "portrait", file);

    const [url, body] = apiMock.post.mock.calls[0];
    expect(url).toBe("/api/v1/invitations/i1/assets");
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get("kind")).toBe("portrait");
    expect((body as FormData).get("file")).toBeInstanceOf(File);
  });

  it("deletes a photo", async () => {
    apiMock.delete.mockResolvedValue({});
    await invitationsService.deleteAsset("i1", "a1");
    expect(apiMock.delete).toHaveBeenCalledWith("/api/v1/invitations/i1/assets/a1", undefined);
  });

  it("reads the public page without a login", async () => {
    apiMock.get.mockResolvedValue({ slug: "priya-arjun" });

    await invitationsService.getPublic("priya-arjun");

    const [url, options] = apiMock.get.mock.calls[0];
    expect(url).toBe("/api/v1/invitations/public/priya-arjun");
    expect(options).toMatchObject({ skipAuth: true });
  });

  it("encodes ids so they cannot change the path", async () => {
    apiMock.get.mockResolvedValue({ ...owner, content: {} });
    await invitationsService.get("a/../b");
    expect(apiMock.get.mock.calls[0][0]).toBe("/api/v1/invitations/a%2F..%2Fb");

    apiMock.get.mockResolvedValue({});
    await invitationsService.getPublic("a/b");
    expect(apiMock.get.mock.calls[1][0]).toBe("/api/v1/invitations/public/a%2Fb");
  });
});
