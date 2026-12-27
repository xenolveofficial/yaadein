import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Navbar } from "@/components/organisms/Navbar"
import { HeroSection } from "@/components/organisms/HeroSection"
import { HowItWorksSection } from "@/components/organisms/HowItWorksSection"
import { FeatureSection } from "@/components/organisms/FeatureSection"
import { QrPricingSection } from "@/components/organisms/QrPricingSection"
import { Footer } from "@/components/organisms/Footer"
import { isQrShareLive } from "@/lib/featureFlags"

export const metadata: Metadata = {
  title: "Yaadein QR Share — One gallery for every guest's photos",
  description:
    "Share a QR code at your wedding or celebration. Guests upload photos from their phones, with no app needed, and you get every moment in one gallery.",
  openGraph: {
    title: "Yaadein QR Share — One gallery for every guest's photos",
    description: "Guests scan a QR code and upload their photos. You get one gallery.",
    type: "website",
  },
}

export default function QrShareLandingPage() {
  // Hidden until NEXT_PUBLIC_QRSHARE_LIVE=true (build-time value).
  if (!isQrShareLive()) notFound()

  return (
    <div className="min-h-screen bg-surface-primary">
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <FeatureSection />
        <QrPricingSection id="pricing" />
      </main>
      <Footer />
    </div>
  )
}
