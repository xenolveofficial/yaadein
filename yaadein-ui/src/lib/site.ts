const DEFAULT_SITE_URL = "https://yaadein.online";

/** Public origin of the site, without a trailing slash. */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (raw || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export const siteConfig = {
  name: "Yaadein",
  description: "Capture, Share & Relive Every Moment in High Definition",
  get url() {
    return getSiteUrl();
  },
};
