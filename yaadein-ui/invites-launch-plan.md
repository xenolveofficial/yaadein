# Yaadein Invites Launch: Home Page and Site Structure Plan

Last updated: 2026-12-26 (phase 2 planned in section 2b). Status legend: `[ ] pending`, `[-] in progress`, `[x] done`.

## 1. Overview

**Goal:** Reposition Yaadein from a QR photo-sharing app into a two-product platform. Invites launches first, and QR Share follows in phase 2. This plan covers the public-facing structure: home page, navigation, footer and the `/invites` section. The invitation product itself (templates cleanup, editor, backend, payments, languages) is already planned in [`digital-invitations-plan.md`](digital-invitations-plan.md) (Parts A to D). This plan does not repeat it. It sequences the work around it.

### Decisions (confirmed with the user, 2026-12-25)

| Topic | Decision |
|---|---|
| Strategy | Hybrid. The home page leads with Invites. QR Share is a secondary card. |
| QR on the home page | Secondary card labelled "Coming soon" with a notify-me button. No link into the QR product flow. |
| Notify-me | No backend. The button opens a `wa.me` link with the prefilled text "Notify me about QR sharing". |
| Existing QR routes | `/pricing`, `/dashboard/create-event`, `/e/[slug]`, `/e/[slug]/gallery` stay working and untouched. Only the home page, navbar and footer change. `/pricing` remains QR pricing for now. |
| Old QR home sections | `HowItWorksSection`, `FeatureSection`, `TestimonialsSection` are unmounted from the home page but stay in the repo for the phase 2 `/qrshare` landing. |
| Invite URLs | `/invites` is the landing and catalog. `/invites/[templateId]` is the public preview. `/templates` redirects to `/invites`. Public invites stay at `/i/[slug]`. The editor stays at `/dashboard/invitations`. |
| Invite price | Flat ₹1499 (149900 paise), the same for every template. No `invitation_templates` table. Templates stay in React code. The two diagram PNGs at the repo root are superseded on both points. `digital-invitations-plan.md` was updated from ₹499 to ₹1499. |
| Release order | Ship the home page and `/invites` first. **Changed 2026-12-25 (user):** the "Customize" button is ON by default, controlled by `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED` (only the exact string `false` turns it off, and then it shows a disabled "Launching soon"). Until `digital-invitations-plan.md` Part C ships `/dashboard/invitations/new`, the enabled button leads to a 404. Set the flag to `false` in any deployment that should not show it yet. |

### Out of scope

- The `/qrshare` landing page and QR pricing changes. These are planned in section 2b (phase 2, tasks Q0 to Q9) and are not part of H1 to H7.
- A waitlist backend.
- Any change to the QR product routes and components.
- Subdomain invites (`name.yaadein.online`).

### What exists today (verified in code)

- Home page: [`src/app/page.tsx`](src/app/page.tsx) composes `Navbar`, `HeroSection`, `HowItWorksSection`, `FeatureSection`, `TestimonialsSection`, `Footer`. All copy lives in [`src/content/landing.content.ts`](src/content/landing.content.ts).
- [`Navbar.tsx`](src/components/organisms/Navbar.tsx) takes its links and CTA from `landingContent.nav`. The CTA is hard-coded to `/dashboard/create-event` in both the desktop and mobile variants.
- [`Footer.tsx`](src/components/organisms/Footer.tsx) renders every link with `href="#"` and hard-codes the tagline "QR-based photo sharing for Indian celebrations."
- Existing bugs on the current home page: the hero CTA is `href="dashboard/create-event"` (relative), the nav "Pricing" link is `pricing` (relative), and `/demo` has no page.
- Template system: 22 templates (13 wedding, 9 birthday), `DynamicTemplateRenderer` takes `templateId` and a `mode` of `live`, `preview` or `edit`, and metadata (id, name, category, tagline, palette, fonts, badge) is in `registry/metadata.ts`. See [`src/assets/templates/README.md`](src/assets/templates/README.md).
- `/templates` is a demo studio: [`src/app/templates/page.tsx`](src/app/templates/page.tsx) only renders `TemplateStudio` with a toast on publish.
- There is no `/invites`, `/i/[slug]` or `/dashboard/invitations` route yet, and no invitation backend.

### Target structure

| Route | Purpose | Phase |
|---|---|---|
| `/` | Invites-led home page, with the QR Share "Coming soon" card | Now |
| `/invites` | Invites landing, template catalog and invite pricing | Now |
| `/invites/[templateId]` | Template preview, with a "Customize" button | Now (button on by default, 404 target until Part C, can be turned off with the flag) |
| `/templates` | Redirects to `/invites` | Now |
| `/dashboard/invitations`, `/i/[slug]` | Editor and public invite | Per `digital-invitations-plan.md` Part C |
| `/qrshare` | QR marketing landing, reusing the old home sections | Phase 2 |
| `/pricing`, `/e/*`, `/dashboard/create-event` | Existing QR product | Unchanged |

---

## 2. Sub-tasks

Each sub-task is independent and reviewable on its own.

**Validation policy (confirmed 2026-12-25):** Do not run tests, typecheck or build after every sub-task. Run them once, at the end of all tasks (H6): `pnpm.cmd test` (vitest run), `pnpm.cmd exec tsc --noEmit` (there is no `typecheck` script in `package.json`), `pnpm.cmd exec eslint src`, and `pnpm.cmd build`. Because errors are only caught at the end, keep each sub-task small, and fix anything H6 reports before calling the work done. Note: Vitest does not typecheck, so a passing test run does not replace `tsc`.

**Heavy tasks (flagged for the user):**
- **H2 (new home page):** the largest UI task. Five new sections, new copy, metadata and an env var. Likely to be split into smaller steps during implementation.
- **H4 (`/invites/[templateId]` preview):** the riskiest task. It wires the lazy template renderer and per-template sample data into a route, and `generateStaticParams` may not work with the client-only renderer.
- **H6 `pnpm build`:** the slowest check. It is a full Next.js build, and it will pre-render the 22 template preview pages if H4 adds `generateStaticParams`.
- **Later, in `digital-invitations-plan.md`:** A2b-4 (rewrite of the 1,260-line `CinematicStoryComposer.tsx`), A5 (rework of the 1,300-line `TemplateStudio`), B4b (image upload pipeline) and B5 (payment generalisation) are the heavy ones.

### H1. Landing content, navbar and footer
- **Intent:** Move the site-wide chrome from "QR product" to "Invites first", since it appears on every page.
- **Expected outcomes:**
  - `landing.content.ts` holds the new copy (nav, invites hero, how it works, showcase heading, pricing teaser, QR card, footer). The old QR copy is kept under a clearly named key for phase 2.
  - Navbar: links are "How it works" (`/#how-it-works`), "Templates" (`/invites#catalog`), and "Pricing" (`/invites#pricing`). The CTA is "Browse Invitations →" and points to `/invites`, in both the desktop and mobile variants. No relative links remain.
  - Footer: tagline and brand blurb describe invitations. Columns drop QR links. Links point to real routes instead of `#`. Entries that have no page yet are removed rather than left dead.
- **Todo:**
  1. Restructure `landingContent` and update the types as needed (it is `as const`).
  2. Update `Navbar.tsx` to read the CTA href from content instead of the hard-coded path.
  3. Update `Footer.tsx` (brand blurb from content, real hrefs).
  4. Check that nothing else imports the keys being renamed (`HeroSection`, `HowItWorksSection`, `FeatureSection`, `TestimonialsSection`, `Footer`, `Navbar` import `landingContent`).
- **Relevant context:** `src/content/landing.content.ts`, `src/components/organisms/Navbar.tsx`, `src/components/organisms/Footer.tsx`.
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `landing.content.ts`: top-level keys are now `nav`, `hero`, `howItWorks`, `showcase`, `pricing`, `qrCard`, `footer` (invites copy), plus `qrShare` holding the old QR copy (`hero`, `howItWorks`, `features`, `testimonials`).
    - Links in `nav`, `hero`, `showcase`, `pricing` and `footer` are objects `{ label, href }`. The `cta` fields in `nav`, `hero.ctaPrimary`, `hero.ctaGhost`, `showcase.cta` and `pricing.cta` are also `{ label, href }`.
    - The new `howItWorks.steps` use lucide icon names `LayoutTemplate`, `PenLine`, `CreditCard`, `Share2` (with `as const`). H2 needs an icon map for them.
    - `qrCard` has `badge`, `heading`, `body`, `cta` and `notifyMessage` ("Notify me about QR sharing"). The WhatsApp number is not in content, since it comes from an env var (open item 1).
    - `pricing.price` is the string "₹1499". It is not derived from a constant, so it must be changed by hand if the price changes.
    - `footer` has `blurb`, `tagline` and two columns (Invitations: `/invites`, `/#how-it-works`, `/invites#pricing`; Account: `/login`, `/signup`, `/dashboard`). The QR, Use Cases, Photographers and Company columns were removed because no pages exist for them.
  - `Navbar.tsx`: links come from content, and the CTA href is read from `nav.cta.href` in both variants. Unused `logo` destructure removed.
  - `Footer.tsx`: blurb and link hrefs come from content, grid changed from 5 to 3 columns.
  - `HeroSection`, `HowItWorksSection`, `FeatureSection` and `TestimonialsSection` now read from `landingContent.qrShare.*` (one-line change each, behaviour unchanged). Their old bugs (relative `dashboard/create-event`, `/demo`) are untouched, as they are unmounted in H2.
  - Context for H2: the nav link `/#how-it-works` only works once the new invites how-it-works section on `/` has `id="how-it-works"` (the old `HowItWorksSection` has that id today). The `/invites#catalog` and `/invites#pricing` anchors need matching ids on `/invites` (H3). Until H3 exists, `/invites` links return 404.

### H2. New home page
- **Intent:** Make the home page sell Invites and tell visitors QR Share is next.
- **Expected outcomes:**
  - `src/app/page.tsx` mounts: a new invites hero, a "how it works" section for invites (pick a template, edit your text, pay once, share a link), a template showcase strip (a few templates from the registry, linking to `/invites/[templateId]`), a pricing teaser (flat ₹1499, live until 180 days after the event), the QR Share "Coming soon" card, and the footer.
  - The QR card has a notify-me button that opens `wa.me` with the prefilled message "Notify me about QR sharing". It reuses `buildWhatsAppLink` from `src/assets/templates/core/links.ts` if that suits, and reads the Yaadein WhatsApp number from an env var.
  - Page metadata (title, description, keywords, Open Graph) describes digital invitations instead of wedding photo QR sharing.
  - The old QR sections are no longer imported by the home page, but their files are untouched.
- **Todo:**
  1. Build the new hero (reuse `SectionLabel`, `Button`, `MotifBackground` and the framer-motion variants pattern from the current `HeroSection`). Decide whether to rework `HeroSection.tsx` or add `InvitesHeroSection.tsx` next to it. Adding a new file keeps the QR hero intact for `/qrshare`.
  2. Build the invites how-it-works, showcase, pricing teaser and QR card sections as organisms, following the existing atomic layout and naming (`PascalCase`, `{Name}Props`).
  3. For the showcase, import only registry metadata (not template components) to keep the home bundle small, as the templates README requires.
  4. Add the WhatsApp number env var (name to be agreed, see open items) to `.env.example`.
  5. Update `page.tsx` composition and metadata.
- **Relevant context:** `src/app/page.tsx`, `src/components/organisms/HeroSection.tsx` and sibling sections, `src/assets/templates/registry/metadata.ts`, `src/assets/templates/core/links.ts`, `src/styles/tokens.css`.
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `src/app/page.tsx` now mounts `Navbar`, `InvitesHeroSection`, `InvitesHowItWorksSection`, `TemplateShowcaseSection`, `PricingTeaserSection`, `QrShareCardSection` and `Footer`. It no longer imports `HeroSection`, `HowItWorksSection`, `FeatureSection` or `TestimonialsSection` (files untouched). Metadata (title, description, keywords, Open Graph) now describes digital invitations.
  - New organisms in `src/components/organisms/`: `InvitesHeroSection.tsx` (client, framer-motion; right side is a decorative stack of three palette-based cards built from registry metadata, no QR mockup, no "10,000+ events"), `InvitesHowItWorksSection.tsx` (own icon map for `LayoutTemplate`, `PenLine`, `CreditCard`, `Share2`), `TemplateShowcaseSection.tsx`, `PricingTeaserSection.tsx`, `QrShareCardSection.tsx`.
  - New molecule `src/components/molecules/TemplateCard.tsx` (`TemplateCardProps { template: TemplateMetadata; className? }`). It shows a palette preview, category and badge, name and tagline, and links to `/invites/<id>`. **H3 can reuse it for the catalog grid.**
  - Section ids on `/`: `how-it-works` (matches the nav link `/#how-it-works`) and `templates`. The pricing teaser and QR card have no id.
  - Showcase imports only `TEMPLATE_METADATA` and shows 6 hand-picked ids (3 wedding, 3 birthday). Ids missing from the registry are skipped. No template count is shown, so nothing is hard-coded.
  - Links from the home page: `/invites`, `/invites#catalog`, `/#how-it-works` and `/invites/<templateId>`. These return 404 until H3 and H4. There are no links to `/pricing`, `/dashboard/create-event` or QR routes.
  - QR card: "Coming soon" badge plus a notify-me button using `buildWhatsAppLink(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, qrCard.notifyMessage)` (it fits as is: it prefixes 91 to bare 10-digit numbers and returns `null` for invalid numbers). When it returns `null` the button is rendered disabled with the label "Notify me (unavailable)". The value is inlined at build time, so changing it needs a rebuild.
  - Env var: `NEXT_PUBLIC_WHATSAPP_NUMBER` (resolves open item 1's naming). There was no `.env.example`, so `yaadein-ui/.env.example` was created with only this entry (`.gitignore` already allows it). The real number still has to be set in `.env.local` and in deployment.
  - `pricing.price` ("₹1499") and the 180-day copy are read from `landingContent.pricing`.

### H3. `/invites` landing and catalog
- **Intent:** Give the invite product its own home with a browsable template catalog and the price.
- **Expected outcomes:**
  - `src/app/invites/page.tsx` (server component with metadata) shows an intro, a category filter (wedding, birthday), a grid of template cards (name, tagline, badge, palette swatch, a preview image or a live thumbnail), and a `#pricing` section (flat ₹1499, what is included, how long it stays live, how it works).
  - Each card links to `/invites/[templateId]`.
  - The catalog reads only `registry/metadata.ts`, so no template component code loads on this page.
- **Todo:**
  1. Create the route, the catalog organism and a `TemplateCard` molecule.
  2. **Thumbnails decision (changed 2026-12-25, supersedes the static-image decision): live preview.** Each `/invites` card renders the real invitation (`DynamicTemplateRenderer`, `mode="preview"`, mobile viewport, sample data from `buildThemeData`) scaled down inside a 3:4 box (`TemplateLivePreview`). The palette face shows until the template chunk has loaded. A card mounts its live render only when it is near the viewport (IntersectionObserver, 300px margin) and unmounts it when it scrolls away, so the catalog never holds all 22 templates at once. The home showcase keeps the palette card. The `previewImage` field and the `public/assets/templates/previews/` TODO were dropped.
  3. Reuse the category metadata from `core/fonts.ts` (`CATEGORY_LIST`) for the filter.
  4. Add the pricing and FAQ copy to `landing.content.ts` or a new `invites.content.ts`, following the existing content-file convention.
- **Relevant context:** `src/assets/templates/registry/metadata.ts`, `src/assets/templates/core/fonts.ts`, `src/components/molecules/PlanCard.tsx` and `PricingTabs.tsx` (as layout references only), `src/app/pricing/page.tsx`.
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `src/app/invites/page.tsx` is a server component with metadata (title, description, Open Graph about digital invitations). It mounts `Navbar`, `InvitesIntroSection`, `InvitesCatalogSection` (`id="catalog"`), `InvitesPricingSection` (`id="pricing"`), `InvitesFaqSection` and `Footer`. Both anchors have `scroll-mt-20`. The intro has two in-page links, `#catalog` and `#pricing`.
  - New organisms in `src/components/organisms/`: `InvitesIntroSection.tsx`, `InvitesCatalogSection.tsx` (the only client component, holds the filter state), `InvitesPricingSection.tsx`, `InvitesFaqSection.tsx` (native `<details>`, no client JS).
  - Catalog: imports only `TEMPLATE_METADATA` and `CATEGORY_LIST`. No template component or renderer is imported. `CATEGORY_LIST` (`wedding`, `birthday`, with `id` and `label`) suited the filter as is. Filter options are All, Wedding and Birthday, and the counts shown on the buttons are computed from the registry.
  - Copy: new `src/content/invites.content.ts` (`invitesContent`: `intro`, `catalog`, `pricing`, `faq`). The price and the "live until 180 days after your event" line are read from `landingContent.pricing`, and the FAQ price answer interpolates that same price. The pricing "how it works" list reuses `landingContent.howItWorks.steps`. No QR, `/pricing` or QR route is mentioned on this page.
  - (Superseded, see todo 2.) `TemplateMetadata.previewImage` was added here and has since been removed. `TemplateCard` now takes a `livePreview` prop, which only the `/invites` catalog sets.
  - Context for H4: every card links to `/invites/<templateId>` (`TemplateCard` builds the href). The `/invites/[templateId]` route does not exist yet, so card links return 404 until H4. `next/image` is used without `unoptimized`, for local files under `public/`, so no `next.config` change is needed.

### H4. `/invites/[templateId]` preview with a gated "Customize" button
- **Intent:** Let anyone preview a template. Show the call to action. It is on by default, and a flag can disable it.
- **Expected outcomes:**
  - `src/app/invites/[templateId]/page.tsx` validates the id against the registry (`notFound()` otherwise), sets per-template metadata, and renders the template through `DynamicTemplateRenderer` in `preview` mode with sample data. A mobile and desktop viewport toggle is available (the renderer already has `viewportMode`).
  - A "Customize" button is shown. **It is enabled by default** (decision changed 2026-12-25). The flag `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED` disables it only when set to the exact string `false`, and then the button shows "Launching soon" and cannot be used. When enabled, it links to `/dashboard/invitations/new?template=<id>` (per `digital-invitations-plan.md` C2). If the middleware already redirects logged-out users from `/dashboard/*` to `/login?next=...`, a single link is enough. Until Part C ships that route, the enabled button leads to a 404.
  - Stock Unsplash sample images appear in the preview only, never in live mode, as `digital-invitations-plan.md` requires.
- **Todo:**
  1. Create the route and a client component for the preview with the viewport toggle.
  2. Find how to get sample data per template (`DEFAULT_INVITE_DATA` in `core/defaults.ts` and `TEMPLATE_SAMPLE_OVERRIDES` in `core/themeSamples.ts`) and pass it in.
  3. Add the feature flag and the disabled state.
  4. Check `generateStaticParams` against the registry to pre-render the 22 preview pages, if it works with the client-only renderer.
- **Relevant context:** `src/assets/templates/engine/DynamicTemplateRenderer.tsx`, `src/assets/templates/core/defaults.ts`, `src/assets/templates/core/themeSamples.ts`, `src/assets/templates/registry/*`, `src/app/e/[slug]/page.tsx` (public dynamic route pattern).
- **Status:** [x] done (2026-12-25). Not yet typechecked or linted. That happens in H6, as agreed.
  - `src/app/invites/[templateId]/page.tsx` is a server component. It reads `params` as a `Promise` (`const { templateId } = await params`). The existing `src/app/e/[slug]/page.tsx` is a client component that unwraps the promise in an effect, so it was not a pattern to copy. Unknown ids call `notFound()`. `generateMetadata` sets title (`<name> <category> invitation | Yaadein`), description (tagline) and Open Graph. The page shows a back link to `/invites#catalog`, category and badge, name, tagline, the price (`landingContent.pricing.price` and `priceNote`, not duplicated), the Customize button, and a note that the preview uses sample data.
  - `src/components/organisms/InvitePreviewClient.tsx` (client) holds the mobile/desktop toggle and renders `DynamicTemplateRenderer` with `mode="preview"` and `viewportMode`. The renderer is loaded with `next/dynamic` and `ssr: false` (same pattern as the gallery page), so no template code is server-rendered. The frame markup copies `TemplateStudio` (the `translate3d` plus `contain` wrapper contains the templates' fixed overlays).
  - Sample data: there was no shared helper, only a private `buildThemeData` inside `TemplateStudio.tsx`. It was moved unchanged to new `src/assets/templates/core/sampleData.ts` (exported `buildThemeData(category, templateId)`), and `TemplateStudio` now imports it, so the merge logic exists once. The page calls it on the server and passes the plain `InviteData` object to the client component.
  - Flag: `src/lib/featureFlags.ts` exports `isInvitesCustomizeEnabled()`. It returns `false` only when `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED` is exactly `"false"` (after trim), so it is **on by default**. Documented in `.env.example`. When off, the button is a disabled "Launching soon". When on, it is a single link to `/dashboard/invitations/new?template=<id>`. That route does not exist until `digital-invitations-plan.md` Part C, so **the enabled button leads to a 404 until then**.
  - Middleware and login `next` findings: `src/middleware.ts` redirects a logged-out visit to any path starting with `/dashboard` to `/login?next=<pathname>`. It uses `request.nextUrl.pathname`, so **the query string (`?template=<id>`) is dropped from `next`**. `src/app/login/page.tsx` **does not read `next` at all**: after email sign-in it always does `router.push("/dashboard")`. Google sign-in (login and signup) uses `redirectTo: <origin>/auth/callback`, and there is no `src/app/auth` route in the repo, so that callback is not handled here (not verified whether it is handled elsewhere). Result: a logged-out user who clicks Customize reaches login but lands on `/dashboard` and loses the chosen template. This is the "unverified item" in `digital-invitations-plan.md`. It is **not fixed here** (out of H4 scope). Before Part C is useful: middleware should keep the search string in `next`, the login page should read and validate `next` (same-origin paths only), and the Google callback should honour it. `signup/page.tsx` was only grepped, not read.
  - `generateStaticParams` **was used** (22 params from `TEMPLATE_METADATA`). It is safe because the page imports no template components, and the renderer is `ssr: false`. The server side only imports metadata and `buildThemeData` (which pulls in `defaults.ts`, `themeSamples.ts` and `storySamples.ts`, plain data). `pnpm build` in H6 will pre-render 22 pages. If the build fails on them, delete the function and the route falls back to on-demand rendering.
  - No QR leak: the page has no QR content and links only to `/invites#catalog`, the navbar and footer links, and the Customize target. Default sample data has `yaadeinGallery.enabled: false` and no override sets it (grep), so the templates' QR gallery block should not render in the preview. Not checked in a browser.
  - For H5/H6 to check: (1) the 22 pages build and render in a browser for both categories, plus a bad id giving the 404 page; (2) the Customize link, and the disabled state with `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED=false`; (3) the token classes used in the new files exist (`text-h2`, `text-body`, `shadow-card`, `rounded-card`, `border-text-primary`, `bg-brand-primary-subtle`, `Spinner size="lg"`), as they were only grep-checked in `tailwind.config.ts`; (4) `preview` mode skips the reveal overlay (read in both composers: `mode === "edit" || mode === "preview"`); (5) sample images are remote stock URLs, and templates do not use `next/image` (grep), so `next.config` image domains should not matter; (6) `TemplateStudio` still compiles after the `buildThemeData` move (its `EventCategory`, `InviteData` and `DEFAULT_INVITE_DATA` imports are still used). **Heavy or risky:** the mobile frame sits under the site navbar, so fixed overlays or music pills inside templates were not checked in a browser; and the 22-page pre-render at build time.

### H5. Redirect `/templates` and retire the demo page
- **Intent:** Stop exposing the unfinished studio publicly and keep old links alive.
- **Expected outcomes:** `/templates` permanently redirects to `/invites`. The page that mounts `TemplateStudio` is removed or replaced by the redirect. `TemplateStudio` itself stays, because `digital-invitations-plan.md` A5 reworks it into the editor.
- **Todo:**
  1. Replace `src/app/templates/page.tsx` with a redirect (or add a redirect in `next.config`).
  2. Make sure nothing else links to `/templates`.
- **Relevant context:** `src/app/templates/page.tsx`, `next.config.*`.
- **Status:** [x] done (2026-12-25). Not yet typechecked, linted or built. That happens in H6, as agreed.
  - `next.config.ts`: added `async redirects()` to the `nextConfig` object with one entry, `/templates` to `/invites`, `permanent: true` (HTTP 308). It sits in the base object, so it also applies when `ANALYZE=true` wraps the config. There were no nested routes, so there is no `/templates/:path*` entry.
  - Deleted `src/app/templates/page.tsx` and the now-empty `src/app/templates/` folder. A stale `.next/dev` cache still mentions the old route. It is a build artifact and is not tracked.
  - `TemplateStudio` and everything under `src/assets/templates/` are untouched, except one doc line in `src/assets/templates/README.md` (the `studio/` entry no longer says "mounted on `/templates`"; it now says it is not mounted on any route and `/templates` redirects to `/invites`). `src/assets/templates/index.ts` still exports `TemplateStudio` and `TemplateStudioProps`. The deleted page was the only route importing it, and nothing else imports it, so nothing else breaks (it stays exported for A5).
  - Grep of `yaadein-ui/src` for `/templates` links (`href`, `router.push`, strings): none left in code. The only matches are asset paths (`/assets/templates/...`, `@/assets/templates/...`) and the section id `id="templates"` on the home showcase (an in-page anchor, unrelated). There is no `middleware.ts` rule, sitemap or robots file that mentions `/templates`. `src/middleware.ts` only gates `/dashboard`. No tests reference the route.
  - **Left for H6 (not touched here):** `digital-invitations-plan.md` still says `/templates` at line 137 (A1 step: "Open `/templates` and view each of the 20 shortlisted templates"), line 328 (C2 expected outcome) and line 330 (C2 relevant context `src/app/templates/page.tsx`, which no longer exists). Note for A1 step: that step relied on the demo studio, which is now gone, so it needs another way to view templates (for example `/invites/<id>`).
  - For H6 to check in a browser: `/templates` returns 308 to `/invites`; the `redirects()` entry is picked up by `next build`.

### H6. Verify the release and keep phase 2 ready
- **Intent:** Confirm that the new front door works and that the QR product is untouched.
- **Expected outcomes:**
  - `pnpm.cmd test`, `pnpm.cmd exec tsc --noEmit`, `pnpm.cmd exec eslint src` and `pnpm.cmd build` all pass. This is the first and only point where they are run for H1 to H5, so fix every failure found here.
  - Manual check of: `/`, `/invites`, `/invites/<id>` for both categories and for a bad id, `/templates` redirect, mobile menu, and the notify-me link.
  - Manual check that `/pricing`, `/dashboard/create-event`, `/e/<existing-slug>` and the gallery still work.
  - The unmounted QR sections still compile, and their content is kept for `/qrshare`.
  - `digital-invitations-plan.md` C2 is updated to say the catalog lives at `/invites` (it currently says `/templates`).
- **Todo:** Run the checks above and record results here.
- **Status:** [x] automated checks done (2026-12-25), browser checks pending.
- **Results (2026-12-25):**
  - `pnpm.cmd exec tsc --noEmit`: pass, no output.
  - `pnpm.cmd test`: pass, 14 files and 121 tests.
  - `pnpm.cmd build`: pass. 41 static pages are generated, and `/invites/[templateId]` is pre-rendered for the registry ids (the 22 templates plus extra paths). The build printed a deprecation warning that the `middleware` file convention should be renamed to `proxy`, and a warning about `tailwind.config.ts` module type. Both are older than this work and were not changed.
  - `pnpm.cmd exec eslint src`: **fails with 3 errors and 59 warnings, none in files changed by H1 to H5.** The errors are `no-explicit-any` in `categories/wedding/BlushPetalRomance.tsx:231` and `LavenderTulleRomance.tsx:240`, and `react/no-unescaped-entities` in `CrimsonKeyDoorRomance.tsx:578`. `git status` shows no changes under `src/assets/templates/categories`, so these were already there. They belong to the template developer's files, so I left them. Fix them (or tell the template developer) before CI treats lint as blocking.
  - HTTP smoke test against the server already listening on port 3000 (probably your dev server, because my `pnpm start` failed with `EADDRINUSE`, so this did **not** test the production build): `/` 200, `/invites` 200, `/invites/wedding-azure-sea-vows` 200, `/invites/birthday-princess-castle` 200, `/invites/nope` 404, `/templates` 308, `/pricing` 200, `/dashboard/create-event` 307 (redirect to login for a logged-out user).
  - `digital-invitations-plan.md` A1 step 1, C2 outcomes and C2 context were updated to point to `/invites`.
- **Still to check by hand in a browser:** the mobile menu, the notify-me link (needs `NEXT_PUBLIC_WHATSAPP_NUMBER`), visual quality of the home page, `/invites` and the preview frame (token classes like `text-h2` and `rounded-card` were not checked visually), the mobile and desktop toggle with fixed overlays inside templates, and `/e/<existing-slug>` and the gallery.

### H7. Switch on "Customize" (later)
- **Intent:** Open the invite flow to customers once the product exists.
- **Expected outcomes:** Because Customize is now on by default (see H4), H7 is no longer "switch it on". It becomes: confirm that `/dashboard/invitations/new?template=<id>` exists and works once `digital-invitations-plan.md` Parts A to C pass their checks (editor at `/dashboard/invitations`, order and payment, public `/i/[slug]`), and remove the flag if it is no longer needed. Until then, any deployment that should not expose the button sets `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED=false`.
- **Status:** [ ] blocked on `digital-invitations-plan.md` Parts A to C

---

## 2b. Phase 2 sub-tasks: QR Share launch (planned 2026-12-25)

**Goal of phase 2:** QR Share goes from a "Coming soon" card to a full second product that sits next to Invites. After this phase the site has two products, a combined pricing page, one dashboard for both, and light cross-selling between them. QR Share's own code (`/e/*`, `/dashboard/create-event`, payments, uploads) already works and is not rebuilt.

### Phase 2 decisions (confirmed with the user, 2026-12-25)

| Topic | Decision |
|---|---|
| QR landing | `/qrshare` is the QR marketing landing, built from the saved QR sections and `landingContent.qrShare` copy. |
| QR pricing | The QR plans move to `/qrshare#pricing`. |
| `/pricing` | Becomes a combined page with two sections: Invites (flat ₹1499) and QR Share plans. The navbar "Pricing" link points to `/pricing`. |
| Dashboard | One dashboard with two sidebar sections, "Invitations" and "Events" (QR). The dashboard home shows both. Existing `/dashboard/*` URLs stay the same. |
| Cross-sell | Light. The home page QR card becomes a full second product section. The invite editor prompts "Add a photo gallery to your invitation". A QR event page prompts "Create an invitation for this event". No bundled pricing. |
| Launch gate | **Decided 2026-12-26 (user): a feature flag.** `NEXT_PUBLIC_QRSHARE_LIVE`, same pattern as the Customize flag in `src/lib/featureFlags.ts`. Unlike Customize it is **off by default**: only the exact string `true` shows the full QR product. It is a build-time `NEXT_PUBLIC_*` value, so changing it needs a rebuild. See Q0. |
| `/demo` | **Decided 2026-12-26 (user): build a demo page.** See Q9. |
| Billing | **Confirmed 2026-12-26 (user):** the billing page must list invitation payments. It currently cannot, see Q4. |

### What exists today for QR (verified in code, 2026-12-25)

- The unmounted sections `HeroSection`, `HowItWorksSection`, `FeatureSection` and `TestimonialsSection` still read `landingContent.qrShare.*`. They compile (the H6 build passed).
- [`src/app/pricing/page.tsx`](src/app/pricing/page.tsx) is a static QR-only page: `PricingTabs` (`HOST_PLANS` and `PHOTOGRAPHER_PLANS` from [`plans.content.ts`](src/content/plans.content.ts)), `FeatureComparison`, a Forever Archive add-on card, and a three-question FAQ.
- The API plans in `Yaadein-api/src/core/plans.py` are starter and free (₹0), basic (₹599, 30 days storage), premium (₹999, 90 days) and elite (365 days, price not set).
- The dashboard is QR-only. `DashboardSidebar` has a flat list (My Events, Create Event, Settings, Billing), `DashboardBottomNav` has four items (Events, Create, Billing, Settings), and `dashboard/page.tsx` lists events only.
- The home page imports `QrShareCardSection` (the "Coming soon" card) and `NEXT_PUBLIC_WHATSAPP_NUMBER`.

**Problems found in existing QR code that phase 2 must fix:**
1. `pricing/page.tsx` links the add-on button to `/create?plan=premium&archive=true`. There is no `/create` route (the build route list shows none), so this link is a 404.
2. `HeroSection.tsx` has `href="dashboard/create-event"` (relative) and a `/demo` link with no page.
3. The pricing FAQ says retention is "90, 180, or 365 days", but `plans.py` has 30, 90 and 365 days. One of them is wrong. Check which before the text goes live again.
4. **The "Forever Archive" add-on has no code behind it.** A search of the API source for "forever" and "archive" finds only the ZIP-download worker. The `/pricing` card sells it at ₹999/year and says photos move to cold storage. If it is not built, it must not be sold on a public page. This is added to Q6.
5. **`/dashboard/billing` cannot show invitation payments today.** It queries Supabase directly (`payments` with `events ( name )`, filtered by `user_id`), labels rows from `payment.plan` through a fixed list (`basic`, `starter`, `premium`, `elite`, `pro`) and shows "Unnamed Event" when there is no event. An invitation payment has `invitation_id` and no `event_id`, so it would show as "Unnamed Event" with a blank plan. It also depends on the existing RLS policy that lets a user read their own payment rows.
6. **The wizard reads only one query parameter.** `CreateEventWizard.tsx` reads `eventId` and nothing else, so `plan` and `archive` params have no effect today.

### Q0. QR launch flag
- **Intent:** Let Q1 to Q5 be merged and deployed while QR Share stays hidden, then switch it on with one setting.
- **Expected outcomes:**
  - `src/lib/featureFlags.ts` gets `isQrShareLive()`, true only when `NEXT_PUBLIC_QRSHARE_LIVE` is exactly `true` after trimming. Documented in `.env.example`.
  - **When the flag is off** (the default): the home page keeps the "Coming soon" card and notify-me button; the navbar and footer show no QR links; `/pricing` shows the Invites section and a short "QR Share is coming soon" note instead of the QR plans (so the old QR-only page is not shown); `/qrshare` and `/demo` call `notFound()` (or redirect to `/`); the dashboard sidebar hides the "Events (QR)" section only for users who have no events.
  - **When the flag is on:** everything in Q1 to Q5 is visible.
  - **Never gated by the flag:** `/e/[slug]`, `/e/[slug]/gallery`, `/dashboard/event/*`, `/dashboard/create-event`, and existing events. People who already hold printed QR codes must keep working in both states.
  - One helper decides, so no component reads the env var directly.
- **Todo:**
  1. Add the helper and its unit test (same style as the Customize flag test, if one exists).
  2. Apply it in each place listed above as Q1 to Q5 are built, and not before.
- **Relevant context:** `src/lib/featureFlags.ts`, `.env.example`.
- **Status:** [x] done (2026-12-26). `isQrShareLive()` is in `src/lib/featureFlags.ts` (true only for the exact string `true` after trim), with `src/lib/featureFlags.test.ts` (it also covers the Customize flag). `NEXT_PUBLIC_QRSHARE_LIVE` is documented in `.env.example`.
  - Where it is applied: `/qrshare` and `/demo` call `notFound()` when off; `/pricing` shows the Invites section plus a "QR Share is coming soon" note when off; the home page, navbar and footer show QR content only when on. `/e/*`, `/dashboard/event/*` and `/dashboard/create-event` are not touched.
  - **Not done from the Q0 outcomes:** "the dashboard sidebar hides the Events (QR) section only for users who have no events". That belongs to Q4 (unified dashboard), which is blocked, so it is still open.
  - `/pricing` is `force-static`, so the flag is read at build time like every other `NEXT_PUBLIC_*` value.

### Q1. `/qrshare` landing page and shared QR pricing section
- **Intent:** Give QR Share its own front door, and make the QR pricing reusable so `/qrshare#pricing` and `/pricing` show the same plans.
- **Expected outcomes:**
  - `src/app/qrshare/page.tsx` (server component, own metadata about QR photo sharing) mounts `Navbar`, the QR `HeroSection`, `HowItWorksSection`, `FeatureSection`, a QR pricing section with `id="pricing"`, an FAQ, and `Footer`. **No testimonials section** (decided 2026-12-26, see Q6): `TestimonialsSection` is not mounted.
  - A new `QrPricingSection` organism extracted from `pricing/page.tsx` (tabs, comparison table, FAQ, and no Forever Archive card). Both `/qrshare` and `/pricing` use it, so plans and prices live in one place (`plans.content.ts`).
  - The hero CTA is an absolute path (`/dashboard/create-event`), and the `/demo` CTA points at the new demo page from Q9.
  - **The Forever Archive card is removed** (decided 2026-12-26, user). It is not carried into `QrPricingSection`, and `/pricing` no longer shows it. This also removes the dead `/create?plan=premium&archive=true` link (problem 1). If the add-on is built later, it comes back as a new task, and the wizard would then need to read `plan` and `archive` (problem 6).
  - The page is only reachable when the QR flag is on (Q0).
- **Todo:**
  1. Extract `QrPricingSection` and its FAQ without changing the visuals.
  2. Fix the hero links, and the retention wording after Q6 (point 3 above).
  3. Create the route and metadata.
  4. Leave the Forever Archive card out when extracting `QrPricingSection`. Also remove it from the plan comparison or FAQ text if either mentions it (grep for "archive" and "Forever" in `src/app/pricing/page.tsx`, `FeatureComparison.tsx` and `plans.content.ts`).
- **Relevant context:** `src/app/pricing/page.tsx`, `src/components/organisms/PricingTabs.tsx`, `FeatureComparison.tsx`, `HeroSection.tsx`, `src/content/plans.content.ts`, `landing.content.ts` (`qrShare` key).
- **Status:** [x] done (2026-12-26). `/qrshare` (`src/app/qrshare/page.tsx`, `notFound()` when the flag is off) shows `HeroSection`, `HowItWorksSection`, `FeatureSection` and the new `QrPricingSection` (plans from `PricingTabs`, FAQ from `QR_PRICING_FAQ`, a "Create an event" button). Also fixed the relative `dashboard/create-event` link in `HeroSection`. The hero "See a live demo" link goes to `/demo` (Q9).

### Q2. Combined `/pricing` page
- **Intent:** One place that explains what each product costs.
- **Expected outcomes:** `/pricing` has two sections with in-page anchors. "Invitations" shows the flat ₹1499 (read from `landingContent.pricing`, never a second copy of the price), what is included, and the 180-days-after-the-event rule, with a CTA to `/invites`. "QR Share" renders `QrPricingSection`, with a CTA into the event wizard. Page title and description cover both products. The navbar "Pricing" link points to `/pricing`, and `/invites#pricing` stays as the in-context invite pricing.
- **Todo:**
  1. Rework `pricing/page.tsx` to use an invites block plus `QrPricingSection`.
  2. Point the navbar "Pricing" link and the footer "Pricing" link to `/pricing` (they now point to `/invites#pricing`).
  3. Make the FAQ cover both products, or split it per section.
- **Relevant context:** `src/app/pricing/page.tsx`, `src/components/organisms/InvitesPricingSection.tsx` (can be reused for the invites block), `landing.content.ts` (`nav.links`, `footer.columns`).
- **Status:** [x] done (2026-12-26). `/pricing` is now Invitations (`InvitesPricingSection`, which got an optional `id` prop) plus QR Share (`QrPricingSection`) when the flag is on; when it is off, QR Share is a "coming soon" note. The old page (Forever Archive card, FAQ) is gone, and `FeatureComparison` is no longer mounted (file kept on purpose, see Q6). Navbar and footer "Pricing" links now point to `/pricing`.

### Q3. Home page, navbar and footer: QR becomes a full product
- **Intent:** Stop calling QR "Coming soon" once it launches, and give both products equal footing.
- **Expected outcomes:**
  - `QrShareCardSection` is replaced by a full QR section (heading, three short benefits from `qrShare.howItWorks`/`features`, a CTA to `/qrshare`, and a secondary link "Create a free event"). The "Coming soon" badge, the notify-me button and `qrCard` copy are removed, and `NEXT_PUBLIC_WHATSAPP_NUMBER` is removed from `.env.example` if nothing else uses it.
  - Navbar links: How it works, Templates, QR Share (`/qrshare`), Pricing (`/pricing`). The CTA can stay "Browse Invitations →". Mobile menu matches.
  - Footer: a "QR Share" column (QR Share, Pricing, Create an event) and `blurb` and `tagline` that mention both products.
  - The home page hero and metadata stay invites-led. Only the second section changes, unless the user decides to re-balance them. The naming is settled (open item 13).
- **Todo:**
  1. Build `QrShareSection` (new) and delete `QrShareCardSection` and `qrCard` copy.
  2. Update `landingContent.nav`, `landingContent.footer`, and the footer brand blurb.
  3. Gate it with `isQrShareLive()` (Q0): flag off keeps the "Coming soon" card, and the notify-me button and `NEXT_PUBLIC_WHATSAPP_NUMBER` stay in use. Remove `qrCard` copy and the env var only in the follow-up cleanup after the flag has been on in production.
- **Relevant context:** `src/app/page.tsx`, `src/components/organisms/QrShareCardSection.tsx`, `Navbar.tsx`, `Footer.tsx`, `landing.content.ts`.
- **Status:** [x] done (2026-12-26). Home page shows `QrShareSection` (new) instead of `QrShareCardSection` when the flag is on. Navbar adds "QR Share" before "Pricing"; footer adds a QR Share column and the combined blurb/tagline. All copy is in `landing.content.ts` (`nav.qrLink`, `qrSection`, `footer.*WithQr`, `footer.qrColumn`).

### Q4. Unified dashboard
- **Intent:** One account, one dashboard, two products.
- **Expected outcomes:**
  - `DashboardSidebar` groups its links under two headings. "Invitations": My invitations (`/dashboard/invitations`), Browse templates (`/invites`). "Events (QR)": My events (`/dashboard`), Create event (`/dashboard/create-event`). Settings and Billing stay below. The URLs of existing routes do not change.
  - `DashboardBottomNav` (mobile, four slots today) still fits: for example Home, Invitations, Events, Billing, with Settings in a menu. Decide in implementation.
  - `/dashboard` shows both: a summary block for invitations (latest few, status, link, expiry) and the existing event grid, each with its own empty state and create button. The page title and description are no longer "My Events" only.
  - **Billing lists invitation payments as well as event payments** (confirmed 2026-12-26). `dashboard/billing/page.tsx` already queries Supabase directly, so the change is small: select `invitation_id` and `invitations ( slug, template_id )` along with `events ( name )`; show the invitation's name (for example "Invitation: <slug>") when `invitation_id` is set, "Unnamed Event" only when neither exists; add an `invitation` entry to `PLAN_LABELS` and show "Invitation" instead of "<plan> Plan"; update the page copy ("across all events" becomes "across invitations and events") and the empty state text. For this to work, `digital-invitations-plan.md` B5 must write `plan = "invitation"` on invitation payments, and the new `invitations` table needs an RLS policy that lets the owner read the row used in the join (B2 enables RLS, and the policy must allow owner reads).
  - A deleted invitation (180-day expiry) sets `Payment.invitation_id` to NULL, so its payment row must still render. Show "Invitation (expired)" when `plan = "invitation"` and `invitation_id` is null.
- **Todo:**
  1. Update `dashboard/billing/page.tsx` as above, with a test or a manual check for four rows: event payment, live invitation payment, expired invitation payment, and a failed payment.
  2. Update the sidebar, bottom nav and `dashboard/page.tsx`.
  3. Reuse the C3 invitation list component for the summary block, instead of building a second one.
- **Relevant context:** `src/components/organisms/DashboardSidebar.tsx`, `DashboardBottomNav.tsx`, `src/app/dashboard/page.tsx`, `src/app/dashboard/billing`, `digital-invitations-plan.md` C3.
- **Status:** [ ] pending (depends on `digital-invitations-plan.md` C3 and C1, because it needs the invitations list service)

### Q5. Cross-sell prompts
- **Intent:** Connect the two products where the user already is, without bundling prices.
- **Expected outcomes:**
  - **In the invite editor** (`digital-invitations-plan.md` C4, gallery-event dropdown): when the user has an active event, the dropdown works as planned. When they have none, show "Add a photo gallery to your invitation" with a link to `/dashboard/create-event`. After creating the event the user returns to the invitation, which needs a safe `returnTo` (same-origin paths only).
  - **On a QR event page** (`/dashboard/event/[id]`): a card "Create an invitation for this event" that links to `/invites?event=<eventId>`. The event id is carried through the template preview into `/dashboard/invitations/new?template=<id>&event=<eventId>`, and the draft is created with that `event_id`. The server still checks that the user owns the event and that it is `active` (B4 rule).
  - No new pricing. Each product is paid for separately.
- **Todo:**
  1. Add the `returnTo` handling (and fix the known `next` gaps: the middleware drops the query string, and `/login` does not read `next`).
  2. Add the editor prompt and the event page card.
  3. Pass `event` through `/invites/[templateId]` and the draft-creation route.
- **Relevant context:** `src/app/dashboard/event/[id]/page.tsx`, `src/app/invites/[templateId]/page.tsx`, `src/middleware.ts`, `src/app/login/page.tsx`, `digital-invitations-plan.md` B4 and C2 to C4.
- **Status:** [ ] pending (depends on `digital-invitations-plan.md` C4 and Q4)

### Q6. QR content accuracy review
- **Intent:** Do not put unverified claims back on a public page.
- **Decisions (2026-12-26, user):**
  - **Testimonials: the three testimonials are not real, so they go. The section is left blank.** `TestimonialsSection` is not mounted on `/qrshare` or anywhere else. The three fabricated quotes (Rekha Nair, Arjun Sharma, Priya Menon) are deleted from `landingContent.qrShare.testimonials`, so they cannot be put back on a page by accident.
  - **Forever Archive: remove the card** (see Q1).
- **Expected outcomes:**
  - `qrShare.testimonials.items` is removed together with its key, and `TestimonialsSection.tsx` is deleted. Verified 2026-12-26: the only references to `TestimonialsSection` and `testimonials` in `src` are the component itself and `landing.content.ts` (its own comment on line 80 also names it), and `page.tsx` no longer imports it, so nothing else breaks. Update that comment too.
  - **"10,000+ events" is removed from the QR hero's `socialProof`.** The user has not confirmed it, and the testimonial decision shows no proof of customers is on record. I also recommend removing "Trusted by Indian families" for the same reason. Keep "No app download needed", which the product backs up. **Confirm this with the user**: it was inferred from the testimonial answer, not stated.
  - The retention wording (problem 3) matches `plans.py`. Any plan name or price shown on `/qrshare` and `/pricing` matches `plans.content.ts` and the API.
- **Todo:**
  1. Delete the testimonial quotes (and the component, if recommended above is accepted) and the two unverified social-proof lines.
  2. Compare the FAQ and the plan cards against `plans.py` and fix whichever is wrong (retention 30/90/365 versus "90, 180, or 365").
- **Relevant context:** `landing.content.ts` (`qrShare.hero.socialProof`, `qrShare.testimonials`), `src/components/organisms/TestimonialsSection.tsx`, `src/app/pricing/page.tsx` (FAQ), `Yaadein-api/src/core/plans.py`.
- **Status:** [x] done (2026-12-26).
  - Deleted `TestimonialsSection.tsx` and the whole `qrShare.testimonials` key from `landing.content.ts` (the three fabricated quotes are gone). Updated the comment above `qrShare`. `TestimonialCard.tsx` (molecule) is now unused but was left in place.
  - `qrShare.hero.socialProof` is now only "✦ No app download needed". Dropping "10,000+ events" and "Trusted by Indian families" was confirmed by the user (2026-12-26).
  - Other unverified claims removed from the QR copy: "yours forever" (hero subheading, now "organized and ready to download"), "Yours for a year" (how-it-works step 3, now "as long as your plan's storage period lasts"), and "by face, moment, and location" (feature 1, now "by face", since only face search exists in the API). The mock WhatsApp link in `FeatureSection` said `Yaadein.app/...`; it now says `yaadein.online/e/priya-wedding-2024`.
  - Retention wording: the old FAQ said "90, 180, or 365 days" and offered a 30-day grace-period backup. `plans.py` has 30 days (basic) and 90 days (premium), and no grace-period or backup code was found by grep. The new FAQ (`QR_PRICING_FAQ` in `plans.content.ts`) says 30 and 90 days, and has no backup, grace-period, proration or DPDP claims. Dropping the upgrade-with-proration, backup/grace-period and Forever Archive FAQ claims was confirmed by the user (2026-12-26).
  - **Known leftover:** `FeatureComparison.tsx` (Starter/Basic/Premium/Elite table, 90/180/365 days, "Lifetime", 24/7 manager) does not match `plans.py` or `plans.content.ts`. It is no longer mounted anywhere, so it is not shown. **Decision (user, 2026-12-26): keep the file for future use.** A note at the top of the file says so. Do not mount it again without rewriting its data. I removed only its "Forever Archive Option" row.

### Q9. `/demo` page
- **Intent:** Let a visitor see what a QR gallery looks like without creating an event, so the "See a live demo" button on the QR hero works.
- **Decision (2026-12-26, user):** build a demo page, as a **static demo**. No seeded real event.
- **Approach: a static, self-contained demo with sample data, no API and no database.**
  - Why: a demo backed by a real event would need a seeded event, a maintained slug, stored sample photos and a way to stop strangers uploading junk into it. A static demo avoids all of that, cannot be vandalised, and works even when the API is down.
  - What it shows: the guest upload screen and the gallery with sample photos. `GalleryScreen` takes an `Event` prop but fetches its list through `mediaService.getGallery` and React Query, and the upload screen posts to the API, so they cannot be reused unchanged against fake data. Preferred approach: build the demo from the presentational parts if they can be separated cheaply; if not, build a small `DemoGallery` and `DemoUpload` (grid, album chips, a disabled upload button with a "Create your own event" prompt). Decide after reading `GalleryScreen` and `GuestUploadScreen` in full.
  - Sample photos: stock images (the QR hero already uses Unsplash URLs). Use a small fixed set, and keep them out of any real event.
  - Clear labelling: a banner "This is a demo. Photos are samples." and a CTA to `/dashboard/create-event` and `/qrshare`.
  - Not indexed: `robots: { index: false }`.
- **Expected outcomes:** `src/app/demo/page.tsx` exists, renders without any network call, and is gated by the QR flag (Q0). The QR hero's ghost CTA links to it.
- **Todo:**
  1. Read `GalleryScreen.tsx` and `GuestUploadScreen.tsx` and decide reuse versus a small separate demo component.
  2. Add sample data (a content file, same convention as `landing.content.ts`).
  3. Build the page, banner and CTAs.
- **Relevant context:** `src/components/organisms/GalleryScreen.tsx`, `GuestUploadScreen.tsx`, `src/app/e/[slug]/gallery/page.tsx`, `HeroSection.tsx` (line 73 links to `/demo`).
- **Status:** [x] done (2026-12-26). `/demo` (`src/app/demo/page.tsx`, `notFound()` when the flag is off, `noindex`) shows a banner, `DemoGallery` (client component using `AlbumChip` and `PhotoThumbnail`, sample data from `src/content/demo.content.ts`), a disabled upload prompt and links to create an event and `/qrshare`. It does not use `GalleryScreen`, because that fetches from the API. Sample images are hot-linked from Unsplash, as `FeatureSection` already does.

### Q7. Launch checklist (operational, no code)
- **Intent:** Tell the people who asked to be notified, and avoid breaking existing QR users.
- **Expected outcomes:** Everyone who used the notify-me button is messaged from the WhatsApp inbox (see open item 11 for the recommendation). Existing printed QR codes at `/e/<slug>` still work (they are not touched by any task here). `NEXT_PUBLIC_QRSHARE_LIVE=true` is set in production and the site is rebuilt. The WhatsApp number env var is removed after the flag has been on for a while (Q3).
- **Status:** [ ] pending

### Q8. Phase 2 verification
- **Intent:** Confirm that both products work together.
- **Expected outcomes:** Run `pnpm.cmd test`, `pnpm.cmd exec tsc --noEmit`, `pnpm.cmd exec eslint src` and `pnpm.cmd build` once, after Q0 to Q6 and Q9 are done (same policy as H6). Note that eslint already reports 3 errors in template files that are not part of this work, so compare the result against that baseline. Check by hand **with the QR flag off and again with it on**: `/`, `/qrshare` (404 when off), `/demo`, `/pricing` (both sections and anchors), `/invites`, navbar and footer on desktop and mobile, the dashboard sidebar and bottom nav, `/dashboard/billing` with an event payment and an invitation payment, a QR event page prompt, the invite editor prompt, and `/e/<existing-slug>` plus the gallery (these must work in both states).
- **Status:** [x] done (2026-12-26). Automated: `tsc --noEmit` clean; `pnpm test` 15 files, 124 tests passed; `eslint src` 3 errors (the known baseline) and 56 warnings, none in the new files; `pnpm build` compiled and generated 43 pages. The user then ran the browser checks and the build, and reported everything worked. Q4 and Q5 are still blocked on `digital-invitations-plan.md` (C1 to C4, B2, B5), so Q8 will need a short re-check for the dashboard and cross-sell parts once they are built.

### Heavy tasks in phase 2 (flagged for the user)
- **Q4 (unified dashboard):** touches shared layout components used by every dashboard page, and depends on the invitations list and payments data. Highest risk of regressions in the existing QR flow. The billing change is small on its own, but it depends on B2 (RLS) and B5 (`plan = "invitation"`) in the other plan.
- **Q9 (`/demo`):** medium. The gallery and upload screens fetch from the API, so the demo may need its own presentational components. Read both screens before committing to reuse.
- **Q1 (`/qrshare` and `QrPricingSection`):** the extraction from `pricing/page.tsx` must not change the QR pricing page's look or behaviour.
- **Q5 (cross-sell):** crosses the invite editor, the QR event page, the preview route and login. It also needs the `next`/`returnTo` fix, which is shared infrastructure.

---

## 3. Order of work

1. H1, H2, H3, H4, H5, H6: front door, preview-only. This can ship independently.
2. `digital-invitations-plan.md` Parts A to D, in the order given in its section 3.
3. H7: confirm "Customize" works end to end.
4. Phase 2 (QR Share launch), after the invite flow is live:
   1. Q0 (the flag) first, then Q6 (remove the fake testimonials and unverified claims), then Q1 (`/qrshare` and `QrPricingSection`), Q9 (`/demo`), Q2 (combined `/pricing`), and Q3 (home, navbar and footer). Q0 to Q3 and Q9 do not depend on the invite backend, so they can be built and deployed earlier with `NEXT_PUBLIC_QRSHARE_LIVE` unset.
   2. Q4 (unified dashboard), then Q5 (cross-sell). These need `digital-invitations-plan.md` C1 to C4.
   3. Q7 (notify the waitlist) at launch, and Q8 (verification) before it.

H1 to H6 only touch the UI. They do not depend on the backend work in Part B.

## 4. Open items

1. **Yaadein WhatsApp number** for the notify-me link: which number, and what should the env var be called? Check whether one already exists in the repo or API config. I did not look.
2. **Catalog thumbnails (decided):** live scaled preview of the real invitation with a palette fallback while loading. No image files are needed. Check in a browser that the scaled renders look right and that scrolling the catalog stays smooth (templates have fonts, video openers and animations).
3. **Feature flag (decided 2026-12-25):** `NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED`, on by default, only `false` disables it. It is set in the environment (`.env.local` or deployment), and being a build-time `NEXT_PUBLIC_*` value it needs a rebuild to change. Open: decide whether production should set it to `false` until Part C ships, since the enabled button currently leads to a 404.
4. **Home page imagery:** the current hero uses Unsplash wedding photos with a QR phone mockup. The new hero needs its own visual (for example a phone showing an invite template). Decide who supplies it.
5. **Testimonials and the "10,000+ events" social proof** are QR-specific claims. The new home page drops them. Say if you want any invite-related social proof there instead.
6. **`/pricing` mismatch:** it remains QR pricing and is not linked from the new home page, navbar or footer, as decided for phase 1. Anyone with the old link still sees QR plans. Phase 2 task Q2 turns it into a combined page.
7. **Template count:** `digital-invitations-plan.md` says 22 in one place and 20 in the A1 and D4 steps. The home page copy should use the registry count and not a hard-coded number.

### Phase 2 open items (answered 2026-12-26)

8. **QR launch gate (decided):** a feature flag, `NEXT_PUBLIC_QRSHARE_LIVE`, off by default. See Q0.
9. **`/demo` (decided 2026-12-26):** a static demo with sample data. See Q9.
10. **QR claims and testimonials (decided 2026-12-26):** the testimonials are not real, so they are removed and the section is left blank. The Forever Archive card is removed. One inference to confirm: "10,000+ events" and "Trusted by Indian families" are also dropped from the QR hero, because there is no proof of either (Q6).
11. **Notify-me list (you asked for a suggestion). Recommendation:** do not build a waitlist backend. Treat it as a launch task (Q7):
    - **Collect now:** put a WhatsApp Business label (for example "QR notify") on each chat that sends "Notify me about QR sharing", and keep a sheet of the numbers, so nothing is lost if the phone changes.
    - **At launch:** message those people one by one or in small batches from the labelled chats. (Broadcast lists only reach contacts who have saved your number, so ask them to save it first.) Also email every existing user from the Supabase user list. They already have accounts, so they are the most likely QR buyers.
    - **Escalate only if needed:** if the label grows past a few hundred before launch, add a minimal `POST /api/v1/waitlist` endpoint then. No code now.
12. **Billing page (confirmed):** invitation payments must show up. The page cannot show them today. The fix is in Q4 and in `digital-invitations-plan.md` B5.
13. **Naming (confirmed):** sidebar sections "Invitations" and "Events (QR)", and the product name "QR Share" on the site.
