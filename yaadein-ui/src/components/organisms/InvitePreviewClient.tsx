"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Monitor, RotateCcw, Smartphone } from "lucide-react"
import { Spinner } from "@/components/atoms/Spinner"
import { cn } from "@/lib/utils"
import type { InviteData, LanguageCode } from "@/assets/templates/core/types"

const LANGUAGE_OPTIONS: { id: LanguageCode; label: string }[] = [
  { id: "en", label: "English" },
  { id: "kn", label: "ಕನ್ನಡ" },
  { id: "ta", label: "தமிழ்" },
  { id: "te", label: "తెలుగు" },
  { id: "ml", label: "മലയാളം" },
]

// The renderer is client-only (React.lazy + browser APIs), so it is never server-rendered.
// This also keeps generateStaticParams on the page safe.
const DynamicTemplateRenderer = dynamic(
  () =>
    import("@/assets/templates/engine/DynamicTemplateRenderer").then(
      (mod) => mod.DynamicTemplateRenderer
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center">
        <Spinner size="lg" />
      </div>
    ),
  }
)

export interface InvitePreviewClientProps {
  templateId: string
  data: InviteData
  className?: string
}

type Viewport = "mobile" | "desktop"

const VIEWPORT_OPTIONS = [
  { id: "mobile", label: "Mobile", Icon: Smartphone },
  { id: "desktop", label: "Desktop", Icon: Monitor },
] as const

export function InvitePreviewClient({ templateId, data, className }: InvitePreviewClientProps) {
  const [viewport, setViewport] = React.useState<Viewport>("mobile")
  const [language, setLanguage] = React.useState<LanguageCode>(data.language || "en")
  // Bumping this remounts the template, which plays the opening reveal again.
  const [replayCount, setReplayCount] = React.useState(0)

  const currentData = React.useMemo(
    () => ({
      ...data,
      language,
    }),
    [data, language]
  )

  return (
    <div className={cn("flex flex-col items-center gap-6", className)}>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div
          role="group"
          aria-label="Language"
          className="inline-flex gap-1 rounded-card border border-border bg-surface-primary p-1"
        >
          {LANGUAGE_OPTIONS.map(({ id, label }) => {
            const active = language === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setLanguage(id)}
                className={cn(
                  "inline-flex h-9 items-center rounded-card px-3 font-body text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                  active
                    ? "bg-brand-primary text-text-inverse"
                    : "text-brand-primary hover:bg-brand-primary-subtle"
                )}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div
          role="group"
          aria-label="Preview size"
          className="inline-flex gap-1 rounded-card border border-border bg-surface-primary p-1"
        >
        {VIEWPORT_OPTIONS.map(({ id, label, Icon }) => {
          const active = viewport === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setViewport(id)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-card px-3 font-body text-sm font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                active
                  ? "bg-brand-primary text-text-inverse"
                  : "text-brand-primary hover:bg-brand-primary-subtle"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => setReplayCount((n) => n + 1)}
          className="inline-flex h-9 items-center gap-2 rounded-card px-3 font-body text-sm font-bold text-brand-primary transition-colors duration-150 hover:bg-brand-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Replay reveal
        </button>
      </div>
    </div>

      {/* transform + contain create a containing block for the template's fixed overlays (same as TemplateStudio) */}
      <div
        style={{ transform: "translate3d(0, 0, 0)", contain: "layout paint" }}
        className={cn(
          "relative overflow-hidden bg-white shadow-card transition-all duration-300",
          viewport === "mobile"
            ? "h-[740px] w-[390px] max-w-full rounded-[38px] border-[8px] border-text-primary"
            : "h-[740px] w-full rounded-card border border-border"
        )}
      >
        <div className="h-full w-full overflow-y-auto">
          <DynamicTemplateRenderer
            key={`${templateId}-${language}-${replayCount}`}
            templateId={templateId}
            data={currentData}
            mode="preview"
            playReveal
            viewportMode={viewport}
          />
        </div>
      </div>
    </div>
  )
}
