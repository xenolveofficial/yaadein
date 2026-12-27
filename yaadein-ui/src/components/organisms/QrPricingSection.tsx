import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/atoms/Button"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { PricingTabs } from "@/components/organisms/PricingTabs"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { QR_PRICING_FAQ } from "@/content/plans.content"
import { cn } from "@/lib/utils"

export interface QrPricingSectionProps {
  /** Anchor id, for example "pricing" on /qrshare. */
  id?: string
  /** Heading level for the section title. Use "h1" only if the page has no other h1. */
  headingAs?: "h1" | "h2"
  className?: string
}

/**
 * QR Share plans and FAQ. Plans come from plans.content.ts, so /qrshare and
 * /pricing always show the same prices.
 */
export function QrPricingSection({ id, headingAs = "h2", className }: QrPricingSectionProps) {
  const Heading = headingAs

  return (
    <section id={id} className={cn("scroll-mt-20 bg-surface-primary py-16 lg:py-20", className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <SectionLabel text="QR SHARE PRICING" />
          <Heading className="font-display text-h2 font-semibold text-text-primary">
            One price per event. No monthly fees.
          </Heading>
          <p className="max-w-2xl font-body text-base text-text-secondary">
            Pay only when you celebrate. Plans in INR, built for Indian weddings and special events.
          </p>
        </div>

        <PricingTabs />

        <div className="mt-6 flex justify-center">
          <Button variant="primary" size="lg" asChild>
            <Link href="/dashboard/create-event">Create an event →</Link>
          </Button>
        </div>

        <div className="mx-auto mt-12 max-w-4xl">
          <h3 className="mb-6 text-center font-heading text-2xl font-bold text-text-primary">
            Frequently Asked Questions
          </h3>
          <Accordion type="single" collapsible className="w-full space-y-4">
            {QR_PRICING_FAQ.map((faq) => (
              <AccordionItem
                key={faq.value}
                value={faq.value}
                className="overflow-hidden rounded-xl border border-border bg-surface-primary shadow-sm"
              >
                <AccordionTrigger className="flex w-full items-center justify-between p-5 font-body text-base font-semibold text-text-primary no-underline hover:text-brand-primary hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="bg-surface-secondary/10 px-5 pb-5 text-sm leading-relaxed text-text-secondary">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
