"use client";

import React from "react";
import type { TemplateProps } from "../../core/types";
import {
  CinematicStoryComposer,
  type CinematicStorySpec,
} from "../../engine/CinematicStoryComposer";

const spec: CinematicStorySpec = {
  id: "wedding-mediterranean-balcony",
  accentColor: "#1B5EA8",
  inkColor: "#1D2430",
  mutedColor: "#516278",
  deskColor: "#F8F5F2",
  revealVariant: "balcony-doors",
  heroKenBurns: true,
  doorColor: "#1352A2",
  // Optional: drop your own licensed/AI-generated 5-6s MP4 clips into /public/assets/templates/videos/
  // revealVideoUrl: "/assets/templates/videos/balcony-open.mp4",
  // heroVideoUrl: "/assets/templates/videos/balcony-breeze.mp4",
  // backgroundVideoUrl: "/assets/templates/videos/blue-watercolor-wash.mp4",
  heroImageUrl: "/assets/templates/illustrations/mediterranean-balcony-scene.jpg",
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

export function MediterraneanBalconyDoors(props: TemplateProps) {
  return <CinematicStoryComposer {...props} spec={spec} />;
}

export default MediterraneanBalconyDoors;
