/**
 * "Customize" on /invites/[templateId]. Enabled by default; only the exact
 * string "false" turns it off. The value is inlined at build time.
 */
export function isInvitesCustomizeEnabled(): boolean {
  return process.env.NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED?.trim() !== "false";
}

/**
 * QR Share launch gate. Off by default; only the exact string "true" turns it
 * on. The value is inlined at build time, so changing it needs a rebuild.
 * Never use this to gate /e/*, /dashboard/event/* or /dashboard/create-event.
 */
export function isQrShareLive(): boolean {
  return process.env.NEXT_PUBLIC_QRSHARE_LIVE?.trim() === "true";
}
