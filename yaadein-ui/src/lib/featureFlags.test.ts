import { afterEach, describe, expect, it, vi } from "vitest";
import { isInvitesCustomizeEnabled, isQrShareLive } from "./featureFlags";

describe("isQrShareLive", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is off when unset or empty", () => {
    vi.stubEnv("NEXT_PUBLIC_QRSHARE_LIVE", "");
    expect(isQrShareLive()).toBe(false);
  });

  it("is on only for the exact string true", () => {
    vi.stubEnv("NEXT_PUBLIC_QRSHARE_LIVE", " true ");
    expect(isQrShareLive()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_QRSHARE_LIVE", "TRUE");
    expect(isQrShareLive()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_QRSHARE_LIVE", "1");
    expect(isQrShareLive()).toBe(false);
  });
});

describe("isInvitesCustomizeEnabled", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is on by default and off only for the exact string false", () => {
    vi.stubEnv("NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED", "");
    expect(isInvitesCustomizeEnabled()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED", "false");
    expect(isInvitesCustomizeEnabled()).toBe(false);
  });
});
