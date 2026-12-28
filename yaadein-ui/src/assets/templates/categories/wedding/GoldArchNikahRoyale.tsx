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
  "/assets/templates/opening-videos/posters/gold-arch-nikah-end.jpg";

const DEFAULT_ARCH_IMAGE =
  "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1545232979-fbf68fe9b10d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
];

export function GoldArchNikahRoyale({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-gold-arch-nikah");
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

  // Couple names monogram (e.g., M & K)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "M"}&${parts[1][0] || "K"}`;
    }
    return "M&K";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "06 · 12 · 2027";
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
      selectedEventIds: ["nikah-walima"],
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
      { time: "6:00 PM", title: "Welcome & Arabian Coffee", description: "Oud welcome, premium dates, and warm Arabian hospitality." },
      { time: "6:45 PM", title: "Nikah Ceremony", description: "Sacred marriage contract & solemn blessing under the floral arch." },
      { time: "8:00 PM", title: "Royal Walima Banquet", description: "Grand culinary feast, traditional sweets & live music." },
      { time: "10:30 PM", title: "Celebration & Oud", description: "Midnight wedding cake cutting & fragrant farewell." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Winter 2024 · Dubai",
        title: "A Celebration Written in Gold",
        description:
          "Two families united in shared values, faith, and a deep vision for a joyful life ahead.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "December 2026 · Doha",
        title: "A Thousand Blessings",
        description:
          "With love and reverence, our families joyfully announce the beginning of our union.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[0], caption: "Grand Arch Floral Backdrop" },
      { src: DEFAULT_STORY_IMAGES[1], caption: "Sacred Nikah Setting" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Walima Banquet Hall" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Maryam & Khalid" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Jumeirah Al Qasr",
        tag: "Dubai · Madinat Jumeirah",
        description:
          "Palatial luxury resort designed in traditional royal Arabian style with waterways and private beaches.",
        bookingNote: "Use code ZAHRA27 for wedding guest suites.",
      },
      {
        name: "Burj Al Arab Jumeirah",
        tag: "Dubai · Umm Suqeim",
        description:
          "Iconic sail-shaped ultra-luxury landmark offering private butler service and panoramic Arabian Gulf vistas.",
        bookingNote: "Private limousine transfer to venue included.",
      },
      {
        name: "One&Only Royal Mirage",
        tag: "Dubai · Al Sufouh",
        description:
          "Arabian palace oasis set amidst 65 acres of lush gardens with tranquil courtyards and private spa suites.",
        bookingNote: "Concierge reservation assistance available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we reach the Grand Ballroom?",
        answer:
          "Valet parking and private chauffeur drop-offs are available at the main palace VIP entrance starting at 5:30 PM.",
      },
      {
        question: "What is the dress code?",
        answer:
          "Modest Evening Elegance or Black Tie. Gilded ivory, royal gold, champagne, and evening formal attire.",
      },
      {
        question: "Are ladies-only seating areas provided?",
        answer:
          "Yes, dedicated private ladies' salons and fully attended hospitality lounges are provided throughout the evening.",
      },
      {
        question: "What is the photography policy?",
        answer:
          "We kindly request no personal social media photography during the sacred ceremony. Professional photographers will capture the memories.",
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
      headline={data.headline || "Maryam & Khalid"}
      eyebrow={data.eyebrow || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"}
      displayDate={data.displayDate || "JUNE 12, 2027"}
      displayTime={data.displayTime || "DUBAI, UAE"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#FAF5EB] font-sans-montserrat antialiased text-[#543611] selection:bg-[#B67E1E] selection:text-[#FFFDF7] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes archBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.018); }
            }
            @keyframes goldGlow {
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
            .animate-arch-breathe {
              animation: archBreathe 18s ease-in-out infinite;
            }
            .animate-gold-glow {
              animation: goldGlow 3.6s ease-in-out infinite;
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

        {/* Persistent 4-Sided Floral Gold Frame */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#FAF5EB]" aria-hidden="true">
          <img
            src={DEFAULT_FRAME_BG}
            alt=""
            className="animate-arch-breathe h-full w-full object-cover object-center opacity-85"
          />
          {/* Subtle gold sparkles and petals */}
          <span className="animate-gold-glow absolute top-[16%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#B67E1E]" />
          <span
            className="animate-gold-glow absolute top-[22%] right-[14%] h-1.5 w-1.5 rounded-full bg-[#C9B489]"
            style={{ animationDelay: "1.5s" }}
          />
          <span
            className="animate-gold-glow absolute bottom-[18%] left-[15%] h-1.5 w-1.5 rounded-full bg-[#B67E1E]"
            style={{ animationDelay: "2.5s" }}
          />
          <span
            className="animate-petal-float absolute left-[20%] h-3 w-2 rounded-full bg-[#EADCC2]/70"
            style={{ animationDelay: "0s" }}
          />
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#B67E1E]/40 bg-white/95 text-[#B67E1E] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#B67E1E] text-white px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#9E6A14]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#B67E1E]/40 bg-white/95 shadow-md backdrop-blur-xs"
          >
            {/* Arabic Bismillah Blessing */}
            <p className="font-serif-cormorant text-base sm:text-lg text-[#B67E1E]" dir="rtl">
              {data.sacredVerse || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"}
            </p>

            <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#543611]/75 tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <div className="flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#B67E1E]">
                {data.headline || "Maryam & Khalid"}
              </h1>
            </div>

            <p className="font-script-vibes text-2xl sm:text-3xl font-normal text-[#543611]">
              {data.subheadline || "Joyfully invite you to their wedding celebration"}
            </p>

            <span className="font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#B67E1E] tabular-nums">
              {formattedDate}
            </span>

            {/* Golden Arch Illustration */}
            <div className="w-full max-w-[220px] rounded-lg overflow-hidden border border-[#B67E1E]/30 shadow-xs">
              <img
                src={DEFAULT_ARCH_IMAGE}
                alt={data.venue?.name || "Palace Grand Ballroom"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#B67E1E]">
                {data.venue?.name || "Jumeirah Al Qasr"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#543611]">
                {data.venue?.city || "Dubai, UAE"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#543611]/70 transition-colors hover:text-[#B67E1E]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#B67E1E]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#B67E1E]/25 py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B67E1E] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#543611]/70">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B67E1E] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#543611]/70">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B67E1E] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#543611]/70">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#B67E1E] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#543611]/70">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#B67E1E]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
                Written in Gold
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#B67E1E]/30 shadow-xs">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#B67E1E] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#543611]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#543611]/85 px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#B67E1E]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#B67E1E]/30 aspect-square shadow-xs transition-all hover:scale-[1.02] hover:border-[#B67E1E]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#543611]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#B67E1E]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE DAY (VERTICAL TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#B67E1E]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#B67E1E]">
                The Ceremony &amp; Reception
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#543611]">
                A joyous evening of sacred vows and royal celebration.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#B67E1E] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#B67E1E] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#543611] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#543611]/80">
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
            className="gsap-reveal-section relative rounded-xl border border-[#B67E1E]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#FAF5EB] border border-[#B67E1E] flex items-center justify-center font-script-vibes text-2xl text-[#B67E1E] shadow-xs">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
              {data.dressCode?.title || "Modest Evening Elegance"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#543611]/85 px-2 text-pretty">
              {data.dressCode?.note ||
                "Formal evening attire in sculpted ivory, royal gold, champagne, and warm desert sand."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#FAF5EB] border border-[#B67E1E]" title="Warm Ivory" />
              <span className="w-6 h-6 rounded-full bg-[#B67E1E] border border-[#C9B489]" title="Royal Gold" />
              <span className="w-6 h-6 rounded-full bg-[#543611] border border-[#B67E1E]" title="Deep Amber" />
              <span className="w-6 h-6 rounded-full bg-white border border-[#B67E1E]" title="Pure Silk" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#B67E1E]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-4 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
              {data.venue?.name || "Jumeirah Al Qasr"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#B67E1E]/30 shadow-xs">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Jumeirah Al Qasr Dubai"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#543611]/85 px-2 text-pretty">
              {data.venue?.addressLine1 || "Madinat Jumeirah, Dubai, UAE."} Valet parking &amp; VIP reception at Main Ballroom entrance.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#B67E1E] text-[#B67E1E] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-xs transition-all hover:bg-[#B67E1E] hover:text-white hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#B67E1E]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#B67E1E]/30 bg-[#FAF5EB] p-4 text-left flex flex-col gap-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#543611] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#B67E1E]/40 bg-white px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#B67E1E]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#543611]/85">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#B67E1E] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0" />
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
            className="gsap-reveal-section relative rounded-xl border border-[#B67E1E]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#B67E1E]/30 bg-[#FAF5EB] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#543611] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#B67E1E] transition-transform duration-300 ${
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
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#B67E1E]/20 font-sans-montserrat text-xs leading-relaxed text-[#543611]/85">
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
            className="gsap-reveal-section relative rounded-xl border border-[#B67E1E]/40 bg-white/95 p-6 flex flex-col gap-4 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
                {data.rsvp?.deadlineText || "Please reply by May 1st, 2027"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#543611]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#543611]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Fatima Al-Nuaimi"
                    className="w-full rounded-lg border border-[#B67E1E]/40 bg-[#FAF5EB] px-3.5 py-2 font-sans-montserrat text-xs text-[#543611] placeholder:text-[#543611]/40 focus:border-[#B67E1E] focus:outline-hidden focus:ring-1 focus:ring-[#B67E1E]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#543611]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="fatima@example.com"
                    className="w-full rounded-lg border border-[#B67E1E]/40 bg-[#FAF5EB] px-3.5 py-2 font-sans-montserrat text-xs text-[#543611] placeholder:text-[#543611]/40 focus:border-[#B67E1E] focus:outline-hidden focus:ring-1 focus:ring-[#B67E1E]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#543611]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#B67E1E] bg-[#B67E1E] text-white shadow-sm"
                          : "border-[#B67E1E]/40 bg-[#FAF5EB] text-[#543611] hover:border-[#B67E1E]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#B67E1E] bg-[#B67E1E] text-white shadow-sm"
                          : "border-[#B67E1E]/40 bg-[#FAF5EB] text-[#543611] hover:border-[#B67E1E]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#543611]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Dietary requests or traditional greetings"
                    className="w-full rounded-lg border border-[#B67E1E]/40 bg-[#FAF5EB] px-3.5 py-2 font-sans-montserrat text-xs text-[#543611] placeholder:text-[#543611]/40 focus:border-[#B67E1E] focus:outline-hidden focus:ring-1 focus:ring-[#B67E1E]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#B67E1E] text-white px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#9E6A14] hover:scale-[1.02] active:scale-98"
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
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#B67E1E]/15 text-[#B67E1E] border border-[#B67E1E]/30 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#543611]">
                  Shukran, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#543611]/85 px-3">
                  {attending === "yes"
                    ? "Your response has been recorded. We look forward to celebrating with you."
                    : "We will miss your presence and pray for your blessings."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#B67E1E] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#B67E1E]/40 bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#B67E1E]/30" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B67E1E]">
              Questions &amp; Royal Concierge
            </span>
            <a
              href="mailto:celebrate@maryamkhalid2027.com"
              className="font-sans-montserrat text-xs text-[#B67E1E] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@maryamkhalid2027.com
            </a>
            <p className="font-sans-montserrat text-xs text-[#543611] tabular-nums hover:opacity-80">
              +971 4 366 8888
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#B67E1E] pt-2">
              {data.headline || "Maryam & Khalid"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#543611]/80 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#B67E1E]/40 bg-white p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#543611] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF5EB] text-[#543611] hover:bg-[#EADCC2]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#B67E1E]/30"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default GoldArchNikahRoyale;
