"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import {
  CinematicStoryComposer,
  type CinematicStorySpec,
} from "../../engine/CinematicStoryComposer";

const spec: CinematicStorySpec = {
  id: "wedding-azure-sea-vows",
  accentColor: "#3D6C94",
  inkColor: "#211E24",
  mutedColor: "#546578",
  deskColor: "#F8F5F2",
  // Drop optional 5-6s MP4 loops into /public/assets/templates/videos/ and uncomment:
  // revealVideoUrl: "/assets/templates/videos/falling-lemon.mp4",
  // heroVideoUrl: "/assets/templates/videos/azure-sea-vows-theme.mp4",
  // backgroundVideoUrl: "/assets/templates/videos/blue-watercolor-wash.mp4",
  heroImageUrl:
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1080&q=80",
  backgroundImageUrl: "/assets/templates/illustrations/azure-watercolor-bg.jpg",
  venueImageUrl: "/assets/templates/illustrations/azure-venue-villa.jpg",
  dressCodeImageUrl:
    "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80",
  galleryImages: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80",
  ],
};

export function AzureSeaVowsCinematic(props: TemplateProps) {
  return <CinematicStoryComposer {...props} spec={spec} />;
}

export default AzureSeaVowsCinematic;
