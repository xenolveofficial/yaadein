// Static sample data for the /demo page. No network calls, no real event.
// Photos are stock images used only for illustration.

const unsplash = (id: string) => `https://images.unsplash.com/${id}?w=600&h=450&fit=crop`

export const demoContent = {
  banner: "This is a demo. Photos are samples.",
  eventName: "Aarav & Meera's Wedding",
  albums: [
    { id: "all", label: "All", icon: undefined },
    { id: "ceremony", label: "Ceremony", icon: "💍" },
    { id: "reception", label: "Reception", icon: "🎉" },
    { id: "candids", label: "Candids", icon: "📷" },
  ],
  photos: [
    { id: "p1", album: "ceremony", src: unsplash("photo-1519741497674-611481863552") },
    { id: "p2", album: "reception", src: unsplash("photo-1606800052052-a08af7148866") },
    { id: "p3", album: "candids", src: unsplash("photo-1583939003579-730e3918a45a") },
    { id: "p4", album: "ceremony", src: unsplash("photo-1591604466107-ec97de577aff") },
    { id: "p5", album: "reception", src: unsplash("photo-1465495976277-4387d4b0b4c6") },
    { id: "p6", album: "candids", src: unsplash("photo-1522673607200-164d1b6ce486") },
    { id: "p7", album: "ceremony", src: unsplash("photo-1511285560929-80b456fea0bc") },
    { id: "p8", album: "reception", src: unsplash("photo-1529636798458-92182e662485") },
    { id: "p9", album: "candids", src: unsplash("photo-1460978812857-470ed1c77af0") },
  ],
  upload: {
    heading: "Add your photos",
    body: "Guests scan the QR code and upload straight from their phone. No app, no login.",
    button: "Upload photos (disabled in demo)",
  },
  ctas: {
    primary: { label: "Create your own event →", href: "/dashboard/create-event" },
    secondary: { label: "Learn more about QR Share", href: "/qrshare" },
  },
} as const
