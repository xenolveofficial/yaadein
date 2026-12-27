import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { landingContent } from "@/content/landing.content"
import { isQrShareLive } from "@/lib/featureFlags"

export interface FooterProps {
  className?: string
}

export function Footer({ className }: FooterProps) {
  const footer = landingContent.footer
  const qrLive = isQrShareLive()
  const blurb = qrLive ? footer.blurbWithQr : footer.blurb
  const tagline = qrLive ? footer.taglineWithQr : footer.tagline
  const columns = qrLive
    ? [footer.columns[0], footer.qrColumn, ...footer.columns.slice(1)]
    : footer.columns
  const copyright = footer.copyright

  return (
    <footer className={`bg-surface-dark pt-16 pb-8 ${className ?? ""}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top section */}
        <div
          className={`grid grid-cols-2 gap-8 pb-12 border-b border-white/10 ${
            qrLive ? "md:grid-cols-4" : "md:grid-cols-3"
          }`}
        >
          {/* Brand col */}
          <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
            <Image
              src="/assets/Yaadein-logo.png"
              alt="Yaadein"
              width={120}
              height={40}
              className="h-20 w-auto brightness-0 invert"
            />
            <p className="font-body text-sm text-text-muted leading-relaxed max-w-[200px]">
              {blurb}
            </p>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.heading} className="flex flex-col gap-3">
              <p className="font-body font-bold text-xs uppercase tracking-widest text-text-muted">
                {col.heading}
              </p>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-body text-sm text-white/60 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6">
          <p className="font-body text-xs text-text-muted">{copyright}</p>
          <p className="font-body text-xs text-text-muted">{tagline}</p>
        </div>
      </div>
    </footer>
  )
}
