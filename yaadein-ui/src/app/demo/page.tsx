import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Navbar } from "@/components/organisms/Navbar"
import { Footer } from "@/components/organisms/Footer"
import { DemoGallery } from "@/components/organisms/DemoGallery"
import { Button } from "@/components/atoms/Button"
import { demoContent } from "@/content/demo.content"
import { isQrShareLive } from "@/lib/featureFlags"

export const metadata: Metadata = {
  title: "QR Share demo — Yaadein",
  description: "See what a Yaadein QR Share gallery looks like. Sample photos only.",
  robots: { index: false, follow: false },
}

export default function DemoPage() {
  // Hidden until NEXT_PUBLIC_QRSHARE_LIVE=true (build-time value).
  if (!isQrShareLive()) notFound()

  const { banner, ctas } = demoContent

  return (
    <div className="min-h-screen bg-surface-primary flex flex-col">
      <Navbar />
      <div role="note" className="bg-brand-primary-subtle text-text-primary text-sm text-center py-2 px-4 font-body">
        {banner}
      </div>
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 py-10">
        <DemoGallery />
        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="primary" size="lg" asChild>
            <Link href={ctas.primary.href}>{ctas.primary.label}</Link>
          </Button>
          <Button variant="ghost" size="lg" asChild>
            <Link href={ctas.secondary.href}>{ctas.secondary.label}</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
