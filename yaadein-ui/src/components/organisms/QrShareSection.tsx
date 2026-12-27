import * as React from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/atoms/Button"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { cn } from "@/lib/utils"
import { landingContent } from "@/content/landing.content"

export interface QrShareSectionProps {
  className?: string
}

/** Full QR Share section for the home page. Mounted instead of QrShareCardSection when the QR flag is on. */
export function QrShareSection({ className }: QrShareSectionProps) {
  const { sectionLabel, heading, body, benefits, cta, secondaryCta } = landingContent.qrSection

  return (
    <section id="qr-share" className={cn("scroll-mt-20 bg-surface-secondary py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4">
          <SectionLabel text={sectionLabel} />
          <h2 className="font-display text-h2 font-semibold text-text-primary">{heading}</h2>
          <p className="max-w-xl font-body text-body text-text-secondary">{body}</p>
          <ul className="flex flex-col gap-2 text-left">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 font-body text-body text-text-secondary">
                <Check className="mt-1 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Button variant="primary" size="lg" asChild>
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
