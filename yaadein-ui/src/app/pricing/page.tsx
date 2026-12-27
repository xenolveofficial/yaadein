import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/organisms/Navbar"
import { Footer } from "@/components/organisms/Footer"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { Button } from "@/components/atoms/Button"
import { InvitesPricingSection } from "@/components/organisms/InvitesPricingSection"
import { QrPricingSection } from "@/components/organisms/QrPricingSection"
import { landingContent } from "@/content/landing.content"
import { isQrShareLive } from "@/lib/featureFlags"

export const dynamic = "force-static"

const qrLive = isQrShareLive()

export const metadata: Metadata = qrLive
  ? {
      title: "Pricing — Yaadein",
      description:
        "Simple pricing for digital invitations and QR photo sharing. One flat price per invitation, one price per event, no monthly fees.",
    }
  : {
      title: "Pricing — Yaadein",
      description: `Digital invitations for weddings and birthdays at one flat price of ${landingContent.pricing.price}. QR photo sharing is coming soon.`,
    }

export default function PricingPage() {
  const { cta } = landingContent.pricing

  return (
    <div className="min-h-screen bg-surface-primary flex flex-col antialiased">
      <Navbar />

      <main className="flex-1">
        <section className="px-4 pt-16 pb-6 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
            <SectionLabel text="PRICING" />
            <h1 className="font-display text-hero font-semibold text-text-primary">
              Simple pricing for every celebration
            </h1>
            {qrLive && (
              <nav aria-label="Pricing sections" className="flex gap-4 font-body text-sm">
                <Link href="#invitations" className="text-brand-primary hover:underline">
                  Invitations
                </Link>
                <Link href="#qr-share" className="text-brand-primary hover:underline">
                  QR Share
                </Link>
              </nav>
            )}
          </div>
        </section>

        {/* Price and wording are read from landingContent.pricing via the shared section. */}
        <InvitesPricingSection id="invitations" />
        <div className="flex justify-center bg-surface-secondary pb-16">
          <Button variant="primary" size="lg" asChild>
            <Link href={cta.href}>{cta.label}</Link>
          </Button>
        </div>

        {qrLive ? (
          <QrPricingSection id="qr-share" />
        ) : (
          <section id="qr-share" className="scroll-mt-20 px-4 py-16 text-center sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
              <h2 className="font-display text-h2 font-semibold text-text-primary">QR Share is coming soon</h2>
              <p className="mt-3 font-body text-body text-text-secondary">
                Guests will scan a QR code and upload their photos to one gallery. Pricing will be published here
                when it launches.
              </p>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
