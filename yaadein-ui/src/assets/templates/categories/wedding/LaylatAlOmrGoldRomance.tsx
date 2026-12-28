"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Heart,
  MapPin,
  CheckCircle2,
  X,
  Hotel,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import type { TemplateProps } from "../../core/types";
import { buildMapsLink } from "../../engine/LuxurySections";
import { RevealOverlay } from "../../engine/RevealOverlay";
import { resolveStory } from "../../core/story";
import { useScrollReveal } from "../../engine/useScrollReveal";

const DEFAULT_FRAME_BG =
  "https://on-the-list-laylat-al-omr-preview.netlify.app/public-site/invitation/assets/final-card.jpg";

const DEFAULT_ARCH_IMAGE =
  "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1545232979-fbf68fe9b10d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
];

export function LaylatAlOmrGoldRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-laylat-al-omr");
  const isForcedMobile = viewportMode === "mobile";
  const ContentTag = viewportMode ? "article" : "main";
  const containerRef = useRef<HTMLElement | null>(null);

  // Shared scroll reveal animations (IntersectionObserver + GSAP)
  useScrollReveal(containerRef);

  // Lightbox Modal state
  const [lightboxImg, setLightboxImg] = useState<{ src: string; caption: string } | null>(null);

  // FAQ Accordion state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // RSVP Form state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [dietary, setDietary] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Replay trigger state for reveal overlay
  const [replayKey, setReplayKey] = useState(0);

  // Live Countdown state
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const target = new Date(data.primaryDateISO).getTime();
    const updateCountdown = () => {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setTimeLeft({
        days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0"),
        hours: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0"),
        minutes: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0"),
        seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, "0"),
      });
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [data.primaryDateISO]);

  // Couple names monogram (e.g., L & O)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+|و/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "L"}&${parts[1][0] || "O"}`;
    }
    return "L&O";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "02 · 20 · 2027";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const yyyy = String(d.getFullYear());
    return `${mm} · ${dd} · ${yyyy}`;
  }, [data.primaryDateISO]);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setSubmitted(true);
    onRsvpSubmit?.({
      guestName: rsvpName,
      attending,
      guestCount: 1,
      selectedEventIds: ["laylat-al-omr"],
      mealPreference: dietary || undefined,
      note: rsvpEmail ? `Email: ${rsvpEmail}` : undefined,
    });
  };

  // Timeline schedule events
  const timelineEvents = useMemo(() => {
    if (story.scheduleDays?.[0]?.events?.length) {
      return story.scheduleDays[0].events;
    }
    return [
      { time: "6:00 PM", title: "Welcome & Arabian Scent", description: "Oud reception, Arabian coffee & luxury dates." },
      { time: "6:45 PM", title: "Solemn Nikah Vows", description: "Sacred blessings beneath the jewelled golden arch." },
      { time: "8:00 PM", title: "Laylat Al-Omr Banquet", description: "Palatial multi-course feast, traditional live music & dining." },
      { time: "10:30 PM", title: "Celebration & Oud", description: "Midnight cake ceremony & fragrant starlit farewell." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Winter 2024 · Desert Dunes",
        title: "Written in the Stars",
        description:
          "Under the vast desert constellations, two lives intertwined in faith, peace, and eternal devotion.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "November 2026 · Abu Dhabi",
        title: "A Love That Blooms Forever",
        description:
          "With the warmest blessings of our families, we begin our shared journey as one.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[0], caption: "Jewelled Golden Arch Setting" },
      { src: DEFAULT_STORY_IMAGES[1], caption: "Sacred Ceremony Hall" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Palace Courtyard by Candlelight" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Layla & Omar Portrait" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Qasr Al Sarab Desert Resort",
        tag: "Abu Dhabi · Liwa Desert",
        description:
          "Spectacular luxury palace resort nestled in the flame-colored dunes with royal private pool villas.",
        bookingNote: "Use code LAYLATALOMR27 for private guest villas.",
      },
      {
        name: "The Ritz-Carlton Abu Dhabi",
        tag: "Abu Dhabi · Grand Canal",
        description:
          "Venetian-inspired palace with waterfront views of the Sheikh Zayed Grand Mosque and private beach.",
        bookingNote: "Private limousine transfer to the venue included.",
      },
      {
        name: "Park Hyatt Abu Dhabi",
        tag: "Abu Dhabi · Saadiyat Island",
        description:
          "Exclusive coastal sanctuary on white sand beaches with world-class dining and luxury spa amenities.",
        bookingNote: "Concierge reservation assistance available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we arrive at the venue?",
        answer:
          "Valet parking and private chauffeur transfers are available at the main Palace Portico starting at 5:15 PM.",
      },
      {
        question: "What is the dress code?",
        answer:
          "Modest Evening Elegance or Black Tie. Gilded gold, champagne, sculpted ivory, and formal evening attire.",
      },
      {
        question: "Are private ladies' hospitality salons available?",
        answer:
          "Yes, dedicated fully-attended ladies' salons and styling lounges are available throughout the evening.",
      },
      {
        question: "What is the photography policy?",
        answer:
          "We kindly request guests refrain from personal social media photography during the ceremony. Professional photos will be shared.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'gold-arch-nikah'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "gold-arch-nikah"}
      headline={data.headline || "Layla & Omar"}
      eyebrow={data.eyebrow || "ليلة العمر"}
      displayDate={data.displayDate || "FEBRUARY 20, 2027"}
      displayTime={data.displayTime || "ABU DHABI, UAE"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#F6F0E5] font-sans-montserrat antialiased text-[#4A3518] selection:bg-[#B89047] selection:text-[#FFFDF7] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes jasmineBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.018); }
            }
            @keyframes goldGlint {
              0%, 100% { opacity: 0.35; transform: scale(0.9); }
              50% { opacity: 0.95; transform: scale(1.2); }
            }
            @keyframes petalFloat {
              0% { transform: translateY(-8vh) translateX(0px) rotate(0deg); opacity: 0; }
              20% { opacity: 0.65; }
              80% { opacity: 0.5; }
              100% { transform: translateY(105vh) translateX(24px) rotate(160deg); opacity: 0; }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            .animate-jasmine-breathe {
              animation: jasmineBreathe 18s ease-in-out infinite;
            }
            .animate-gold-glint {
              animation: goldGlint 3.6s ease-in-out infinite;
            }
            .animate-petal-float {
              animation: petalFloat 15s linear infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Ambient Gold Shimmer & Jasmine Elements */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F6F0E5]" aria-hidden="true">
          <span className="animate-gold-glint absolute top-[16%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#B89047]" />
          <span
            className="animate-gold-glint absolute top-[22%] right-[14%] h-1.5 w-1.5 rounded-full bg-[#E5CA85]"
            style={{ animationDelay: "1.5s" }}
          />
          <span
            className="animate-gold-glint absolute bottom-[18%] left-[15%] h-1.5 w-1.5 rounded-full bg-[#B89047]"
            style={{ animationDelay: "2.5s" }}
          />
          <span
            className="animate-petal-float absolute left-[20%] h-3 w-2 rounded-full bg-[#E5CA85]/60"
            style={{ animationDelay: "0s" }}
          />
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#B89047]/40 bg-white/95 text-[#B89047] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#B89047] text-white px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#9C7530]"
          >
            RSVP
          </a>
        </div>

        {/* Continuous Mobile Stationery Flow */}
        <ContentTag
          ref={containerRef}
          className={`relative z-10 mx-auto px-4 pt-16 pb-28 flex flex-col gap-8 ${
            isForcedMobile ? "w-full max-w-[340px]" : "w-full max-w-[340px] sm:max-w-[380px]"
          }`}
        >
          {/* 1. HERO SECTION */}
          <section
            id="hero"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#B89047]/40 bg-white/95 shadow-md backdrop-blur-xs"
          >
            {/* Arabic Laylat Al-Omr Header */}
            <p className="font-serif-cormorant text-2xl sm:text-3xl font-semibold text-[#B89047]" dir="rtl">
              {data.sacredVerse || "ليلة العمر"}
            </p>

            <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#4A3518]/75 tracking-[0.24em]">
              {data.eyebrow || "The Wedding Celebration Of"}
            </span>

            <div className="flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#B89047]">
                {data.headline || "Layla & Omar"}
              </h1>
            </div>

            <p className="font-script-vibes text-2xl sm:text-3xl font-normal text-[#4A3518]">
              {data.subheadline || "Invite you to celebrate the beginning of forever"}
            </p>

            <span className="font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#B89047] tabular-nums">
              {formattedDate}
            </span>

            {/* Arch Illustration */}
            <div className="w-full max-w-[220px] rounded-lg overflow-hidden border border-[#B89047]/30 shadow-xs">
              <img
                src={DEFAULT_ARCH_IMAGE}
                alt={data.venue?.name || "Palace Grand Hall"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#B89047]">
                {data.venue?.name || "Qasr Al Sarab"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#4A3518]">
                {data.venue?.city || "Abu Dhabi, UAE"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#4A3518]/70 transition-colors hover:text-[#B89047]"
              aria-label="Scroll for more details"
            >
              <span className="font-sans-montserrat text-[9px] font-semibold uppercase tracking-[0.24em]">
                Scroll For Details
              </span>
              <ChevronDown className="h-4 w-4" />
            </a>
          </section>

          {/* 2. COUNTDOWN SECTION */}
          <section
            id="countdown"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#B89047]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#B89047]/25 py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B89047] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#4A3518]/70">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B89047] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#4A3518]/70">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B89047] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#4A3518]/70">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B89047] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#4A3518]/70">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#B89047]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
                Written in the Stars
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#B89047]/30 shadow-xs">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#B89047] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#4A3518]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#4A3518]/85 px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#B89047]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#B89047]/30 aspect-square shadow-xs transition-all hover:scale-[1.02] hover:border-[#B89047]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#4A3518]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#B89047]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE EVENING (VERTICAL TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#B89047]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#B89047]">
                The Evening
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#4A3518]">
                A golden celebration of sacred union and blessings.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#B89047] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#B89047] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#4A3518] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#4A3518]/80">
                      {ev.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. DRESS CODE */}
          <section
            id="dresscode"
            className="gsap-reveal-section relative rounded-xl border border-[#B89047]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#F6F0E5] border border-[#B89047] flex items-center justify-center font-script-vibes text-2xl text-[#B89047] shadow-xs">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
              {data.dressCode?.title || "Gilded Gold & Arabian Silk"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#4A3518]/85 px-2 text-pretty">
              {data.dressCode?.note ||
                "Formal evening attire in gilded gold, warm sand, sculpted ivory, and traditional silks."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#F6F0E5] border border-[#B89047]" title="Warm Cream" />
              <span className="w-6 h-6 rounded-full bg-[#B89047] border border-[#E5CA85]" title="Gilded Gold" />
              <span className="w-6 h-6 rounded-full bg-[#4A3518] border border-[#B89047]" title="Deep Amber" />
              <span className="w-6 h-6 rounded-full bg-white border border-[#B89047]" title="Ivory Silk" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#B89047]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-4 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
              {data.venue?.name || "Qasr Al Sarab"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#B89047]/30 shadow-xs">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Qasr Al Sarab Abu Dhabi"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#4A3518]/85 px-2 text-pretty">
              {data.venue?.addressLine1 || "Liwa Desert, Abu Dhabi, UAE."} Valet parking &amp; VIP reception at Main Palace Gate.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#B89047] text-[#B89047] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-xs transition-all hover:bg-[#B89047] hover:text-white hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#B89047]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#B89047]/30 bg-[#F6F0E5] p-4 text-left flex flex-col gap-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#4A3518] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#B89047]/40 bg-white px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#B89047]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#4A3518]/85">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#B89047] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0 text-[#B89047]" />
                      <span>{hotel.bookingNote}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 9. FAQS SECTION */}
          <section
            id="faq"
            className="gsap-reveal-section relative rounded-xl border border-[#B89047]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#B89047]/30 bg-[#F6F0E5] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#4A3518] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#B89047] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#B89047]/20 font-sans-montserrat text-xs leading-relaxed text-[#4A3518]/85">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 10. RSVP SECTION */}
          <section
            id="rsvp"
            className="gsap-reveal-section relative rounded-xl border border-[#B89047]/40 bg-white/95 p-6 flex flex-col gap-4 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
                {data.rsvp?.deadlineText || "Please reply by January 15th, 2027"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#4A3518]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#4A3518]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Yasmeen Al-Sabah"
                    className="w-full rounded-lg border border-[#B89047]/40 bg-[#F6F0E5] px-3.5 py-2 font-sans-montserrat text-xs text-[#4A3518] placeholder:text-[#4A3518]/40 focus:border-[#B89047] focus:outline-hidden focus:ring-1 focus:ring-[#B89047]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#4A3518]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="yasmeen@example.com"
                    className="w-full rounded-lg border border-[#B89047]/40 bg-[#F6F0E5] px-3.5 py-2 font-sans-montserrat text-xs text-[#4A3518] placeholder:text-[#4A3518]/40 focus:border-[#B89047] focus:outline-hidden focus:ring-1 focus:ring-[#B89047]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#4A3518]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#B89047] bg-[#B89047] text-white shadow-sm"
                          : "border-[#B89047]/40 bg-[#F6F0E5] text-[#4A3518] hover:border-[#B89047]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#B89047] bg-[#B89047] text-white shadow-sm"
                          : "border-[#B89047]/40 bg-[#F6F0E5] text-[#4A3518] hover:border-[#B89047]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#4A3518]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Dietary requests or warm wishes"
                    className="w-full rounded-lg border border-[#B89047]/40 bg-[#F6F0E5] px-3.5 py-2 font-sans-montserrat text-xs text-[#4A3518] placeholder:text-[#4A3518]/40 focus:border-[#B89047] focus:outline-hidden focus:ring-1 focus:ring-[#B89047]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#B89047] text-white px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#9C7530] hover:scale-[1.02] active:scale-98"
                >
                  Confirm RSVP
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center flex flex-col items-center gap-2.5 py-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#B89047]/15 text-[#B89047] border border-[#B89047]/30 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#4A3518]">
                  Shukran, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#4A3518]/85 px-3">
                  {attending === "yes"
                    ? "Your response has been recorded. We look forward to celebrating with you."
                    : "We will miss your presence and send our warmest blessings."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#B89047] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#B89047]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#B89047]/30" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B89047]">
              Questions &amp; Royal Concierge
            </span>
            <a
              href="mailto:celebrate@laylaomar2027.com"
              className="font-sans-montserrat text-xs text-[#B89047] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@laylaomar2027.com
            </a>
            <p className="font-sans-montserrat text-xs text-[#4A3518] tabular-nums hover:opacity-80">
              +971 2 885 6666
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#B89047] pt-2">
              {data.headline || "Layla & Omar"}
            </p>
          </footer>
        </ContentTag>

        {/* Gallery Lightbox Modal */}
        <AnimatePresence>
          {lightboxImg && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxImg(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3518]/80 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#B89047]/40 bg-white p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#4A3518] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F0E5] text-[#4A3518] hover:bg-[#E5CA85]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#B89047]/30"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default LaylatAlOmrGoldRomance;
