"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/atoms/Spinner";
import type { InviteData } from "@/assets/templates/core/types";

const DynamicTemplateRenderer = dynamic(
  () =>
    import("@/assets/templates/engine/DynamicTemplateRenderer").then(
      (mod) => mod.DynamicTemplateRenderer
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-full items-center justify-center bg-surface-primary">
        <Spinner size="lg" />
      </div>
    ),
  }
);

export interface PublicInviteViewProps {
  templateId: string;
  data: InviteData;
}

export function PublicInviteView({ templateId, data }: PublicInviteViewProps) {
  return (
    <main
      lang={data.language}
      className="min-h-screen w-full bg-surface-primary flex justify-center"
    >
      <div className="w-full max-w-full">
        <DynamicTemplateRenderer
          templateId={templateId}
          data={data}
          mode="live"
          playReveal
        />
      </div>
    </main>
  );
}
