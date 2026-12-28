"use client";

import React, { useState, useRef } from "react";
import dynamic from "next/dynamic";
import { Maximize2, Minimize2, Monitor, RotateCcw, Smartphone } from "lucide-react";
import { Spinner } from "@/components/atoms/Spinner";
import { cn } from "@/lib/utils";
import type { InviteData } from "../core/types";

const DynamicTemplateRenderer = dynamic(
  () =>
    import("../engine/DynamicTemplateRenderer").then(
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
);

export interface InvitationPreviewPaneProps {
  templateId: string;
  data: InviteData;
  className?: string;
  allowFullscreen?: boolean;
}

export function InvitationPreviewPane({
  templateId,
  data,
  className,
  allowFullscreen = true,
}: InvitationPreviewPaneProps) {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  const handleReplay = () => {
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTop = 0;
    }
    setReplayKey((k) => k + 1);
  };

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 w-full max-w-[420px]">
        <div
          role="group"
          aria-label="Preview Device"
          className="inline-flex rounded-lg border border-border bg-surface-primary p-1 shadow-xs"
        >
          <button
            type="button"
            aria-pressed={device === "mobile"}
            onClick={() => setDevice("mobile")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
              device === "mobile"
                ? "bg-brand-primary text-text-inverse"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            aria-pressed={device === "desktop"}
            onClick={() => setDevice("desktop")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
              device === "desktop"
                ? "bg-brand-primary text-text-inverse"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
            )}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface-primary px-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary shadow-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          {allowFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-surface-primary px-2 text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors shadow-xs"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen preview"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Frame Container */}
      <div
        style={{ transform: "translate3d(0, 0, 0)", contain: "layout paint" }}
        className={cn(
          "relative overflow-hidden bg-white shadow-card transition-all duration-300",
          isFullscreen
            ? "fixed inset-4 z-50 rounded-2xl border border-border shadow-2xl flex flex-col"
            : device === "mobile"
            ? "h-[740px] w-[390px] max-w-full rounded-[38px] border-[8px] border-text-primary"
            : "h-[740px] w-full max-w-4xl rounded-2xl border border-border"
        )}
      >
        <div ref={previewScrollRef} className="h-full w-full overflow-y-auto">
          <DynamicTemplateRenderer
            key={`${templateId}-${data.language}-${replayKey}`}
            templateId={templateId}
            data={data}
            mode="edit"
            viewportMode={device}
            playReveal
          />
        </div>
      </div>
    </div>
  );
}
