export const landingContent = {
  nav: {
    logo: "YAADEIN",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Templates", href: "/invites#catalog" },
      { label: "Pricing", href: "/pricing" },
    ],
    // Added before "Pricing" only when the QR launch flag is on (isQrShareLive).
    qrLink: { label: "QR Share", href: "/qrshare" },
    cta: { label: "Browse Invitations →", href: "/invites" },
  },

  // Invites-first home page copy (used by the new home sections in H2).
  hero: {
    sectionLabel: "DIGITAL INVITATIONS FOR INDIAN CELEBRATIONS",
    h1: "Your invitation, beautifully designed. Shared with one link.",
    subheading:
      "Pick a template, add your details, and send a single link on WhatsApp. No printing, no design skills, no waiting.",
    ctaPrimary: { label: "Browse Invitations →", href: "/invites" },
    ctaGhost: { label: "How it works", href: "/#how-it-works" },
    socialProof: [
      "✦ Wedding & birthday designs",
      "✦ Share on WhatsApp in seconds",
      "✦ Pay once, no subscription",
    ],
  },

  howItWorks: {
    sectionLabel: "HOW YAADEIN INVITES WORK",
    heading: "From template to shared link in minutes",
    steps: [
      {
        icon: "LayoutTemplate" as const,
        title: "Pick a template",
        body: "Browse wedding and birthday designs and preview each one.",
      },
      {
        icon: "PenLine" as const,
        title: "Edit your text",
        body: "Add names, date, venue and your own words.",
      },
      {
        icon: "CreditCard" as const,
        title: "Pay once",
        body: "One flat price for every template. No hidden charges.",
      },
      {
        icon: "Share2" as const,
        title: "Share your link",
        body: "Send it on WhatsApp or anywhere. Guests open it on any phone.",
      },
    ],
  },

  showcase: {
    sectionLabel: "TEMPLATES",
    heading: "Designs for every celebration",
    subheading: "Weddings, birthdays and more. Preview any template before you decide.",
    cta: { label: "See all templates →", href: "/invites#catalog" },
  },

  pricing: {
    sectionLabel: "PRICING",
    heading: "One price. Every template.",
    price: "₹1499",
    priceNote: "per invitation, one-time",
    body: "Your invitation page stays live until 180 days after your event date.",
    cta: { label: "Browse Invitations →", href: "/invites" },
  },

  // QR Share full section on the home page. Shown instead of qrCard when the
  // QR launch flag is on (isQrShareLive).
  qrSection: {
    sectionLabel: "YAADEIN QR SHARE",
    heading: "Collect every guest's photos in one gallery",
    body: "Share a QR code at your event. Guests upload from their phones, and you get every moment in one place.",
    benefits: [
      "Guests scan and upload, with no app to install",
      "One gallery for every moment of your event",
      "Optional face search to find your own photos",
    ],
    cta: { label: "Explore QR Share →", href: "/qrshare" },
    secondaryCta: { label: "Create a free event", href: "/dashboard/create-event" },
  },

  // QR Share "Coming soon" card on the home page, shown while the QR launch flag is off.
  qrCard: {
    badge: "Coming soon",
    heading: "Yaadein QR Share",
    body: "Guests scan a QR code and upload their photos from their phones. One gallery for every moment of your event.",
    cta: "Notify me",
    notifyMessage: "Notify me about QR sharing",
  },

  // Original QR photo-sharing copy. Kept for the phase 2 /qrshare landing page,
  // and read by HeroSection, HowItWorksSection and FeatureSection.
  qrShare: {
    hero: {
      sectionLabel: "FOR INDIAN WEDDINGS & CELEBRATIONS",
      h1: "Every guest's photo. One beautiful gallery.",
      subheading:
        "Share a QR code. Guests upload from their phones. You get every candid moment in one gallery, organized and ready to download.",
      ctaPrimary: "Create Free Event →",
      ctaGhost: "See a live demo",
      socialProof: ["✦ No app download needed"],
    },

    howItWorks: {
      sectionLabel: "HOW Yaadein WORKS",
      steps: [
        {
          icon: "QrCode" as const,
          title: "Create your event",
          body: "2 minutes. QR code ready.",
        },
        {
          icon: "Upload" as const,
          title: "Guests upload instantly",
          body: "Scan, upload, done. No app. No login.",
        },
        {
          icon: "Grid2x2" as const,
          title: "One gallery, all memories",
          body: "Browse, search and download for as long as your plan's storage period lasts.",
        },
      ],
    },

    features: [
      {
        label: "AI-ORGANISED",
        title: "Smart gallery, AI-organized",
        body: "Our AI groups photos by face, so guests can find the photos they appear in without scrolling through everything.",
      },
      {
        label: "SHARE BACK",
        title: "Share back to WhatsApp",
        body: "One tap sends guests a personalized gallery link over WhatsApp. No app, no sign-up, no friction.",
      },
      {
        label: "VENUE READY",
        title: "Built for Indian venues",
        body: "Chunked multipart uploads work even on crowded venue Wi-Fi. Every photo makes it through.",
      },
    ],
  },

  footer: {
    logo: "Yaadein",
    blurb:
      "Beautiful digital invitations for weddings and birthdays. Pick a template, add your details, share one link.",
    tagline: "Digital invitations for Indian celebrations",
    // Used instead of blurb and tagline when the QR launch flag is on.
    blurbWithQr:
      "Beautiful digital invitations for weddings and birthdays, and QR photo sharing for every guest's memories.",
    taglineWithQr: "Invitations and photo sharing for Indian celebrations",
    // Added as a column only when the QR launch flag is on.
    qrColumn: {
      heading: "QR Share",
      links: [
        { label: "QR Share", href: "/qrshare" },
        { label: "Pricing", href: "/pricing" },
        { label: "Create an event", href: "/dashboard/create-event" },
      ],
    },
    columns: [
      {
        heading: "Invitations",
        links: [
          { label: "Browse Invitations", href: "/invites" },
          { label: "How it works", href: "/#how-it-works" },
          { label: "Pricing", href: "/pricing" },
        ],
      },
      {
        heading: "Account",
        links: [
          { label: "Log in", href: "/login" },
          { label: "Sign up", href: "/signup" },
          { label: "Dashboard", href: "/dashboard" },
        ],
      },
    ],
    copyright: `© ${new Date().getFullYear()} Yaadein. All rights reserved.`,
  },
} as const;
