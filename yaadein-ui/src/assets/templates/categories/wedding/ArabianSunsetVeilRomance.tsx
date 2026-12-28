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
  "/assets/templates/opening-videos/posters/arabian-sunset-veil-end.jpg";

const DEFAULT_ARCH_IMAGE =
  "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1545232979-fbf68fe9b10d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
];

export function ArabianSunsetVeilRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-arabian-sunset-veil");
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

  // Couple names monogram (e.g., N & S)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+|و/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "N"}&${parts[1][0] || "S"}`;
    }
    return "N&S";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "12 · 17 · 2027";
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
      selectedEventIds: ["sunset-wedding"],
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
      { time: "5:00 PM", title: "Sunset Welcome & Gahwa", description: "Traditional Arabic coffee, dates & ocean terrace breeze." },
      { time: "5:45 PM", title: "Sacred Nikah Vows", description: "Solemn ceremony with evening sunset views over the Gulf." },
      { time: "7:00 PM", title: "Royal Sunset Banquet", description: "Palace culinary dinner, oud ensemble & fine dining." },
      { time: "10:00 PM", title: "Celebration & Midnight Cake", description: "Midnight wedding toast and starlight farewell." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Winter 2024 · Abu Dhabi",
        title: "Sunset Over the Corniche",
        description:
          "Under the golden light of the Arabian Gulf, a journey of shared devotion and mutual respect began.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "December 2026 · Saadiyat Island",
        title: "A Vow by the Shore",
        description:
          "Beneath the serene twilight sky, Sultan asked Noura to join their lives in harmony and love.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[0], caption: "Emirates Palace Sunset View" },
      { src: DEFAULT_STORY_IMAGES[1], caption: "The Grand Ballroom Decor" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Sea Terrace by Candlelight" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Noura & Sultan Portrait" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Emirates Palace Mandarin Oriental",
        tag: "Abu Dhabi · West Corniche",
        description:
          "Majestic palace hotel on a private beach with lavish Arabian suites and golden domed architecture.",
        bookingNote: "Use code SUNSET27 for wedding guest suites.",
      },
      {
        name: "The St. Regis Abu Dhabi",
        tag: "Abu Dhabi · Nation Towers",
        description:
          "Grand luxury hotel with signature St. Regis butler service and direct private beach access on the Corniche.",
        bookingNote: "Complimentary car transfer to the wedding venue.",
      },
      {
        name: "Rosewood Abu Dhabi",
        tag: "Abu Dhabi · Al Maryah Island",
        description:
          "Ultra-luxurious waterfront hotel with world-class dining, Sense spa retreat, and panoramic skyline views.",
        bookingNote: "Concierge reservation assistance available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we reach Emirates Palace?",
        answer:
          "Private valet parking and chauffeur drop-offs are available at the main Palace Portico starting at 4:30 PM.",
      },
      {
        question: "What is the dress code?",
        answer:
          "Royal Evening Formal or Black Tie. Sunset gold, champagne, twilight navy, and elegant evening wear.",
      },
      {
        question: "Will the celebration be held indoors or outdoors?",
        answer:
          "The sunset welcome is on the sea terrace, followed by indoor dinner and celebrations in the grand ballroom.",
      },
      {
        question: "Is there luggage assistance upon arrival?",
        answer:
          "Yes, full concierge luggage handling and attended cloakrooms are available at the palace lobby.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'arabian-sunset-veil'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "arabian-sunset-veil"}
      headline={data.headline || "Noura & Sultan"}
      eyebrow={data.eyebrow || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"}
      displayDate={data.displayDate || "DECEMBER 17, 2027"}
      displayTime={data.displayTime || "ABU DHABI, UAE"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#1F2440] font-sans-montserrat antialiased text-[#FDFBF7] selection:bg-[#F1D49B] selection:text-[#1F2440] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes veilBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.018); }
            }
            @keyframes sunsetGlow {
              0%, 100% { opacity: 0.35; transform: scale(0.9); }
              50% { opacity: 0.95; transform: scale(1.2); }
            }
            @keyframes silkDrift {
              0% { transform: translateY(-8vh) translateX(0px) rotate(0deg); opacity: 0; }
              20% { opacity: 0.65; }
              80% { opacity: 0.5; }
              100% { transform: translateY(105vh) translateX(24px) rotate(160deg); opacity: 0; }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            .animate-veil-breathe {
              animation: veilBreathe 18s ease-in-out infinite;
            }
            .animate-sunset-glow {
              animation: sunsetGlow 3.6s ease-in-out infinite;
            }
            .animate-silk-drift {
              animation: silkDrift 16s linear infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Persistent 4-Sided Sunset Veil & Indigo Frame */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1F2440]" aria-hidden="true">
          <img
            src={DEFAULT_FRAME_BG}
            alt=""
            className="animate-veil-breathe h-full w-full object-cover object-center opacity-85"
          />
          {/* Subtle gold sparkles and silk elements */}
          <span className="animate-sunset-glow absolute top-[16%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#F1D49B]" />
          <span
            className="animate-sunset-glow absolute top-[22%] right-[14%] h-1.5 w-1.5 rounded-full bg-[#E8C988]"
            style={{ animationDelay: "1.5s" }}
          />
          <span
            className="animate-sunset-glow absolute bottom-[18%] left-[15%] h-1.5 w-1.5 rounded-full bg-[#F1D49B]"
            style={{ animationDelay: "2.5s" }}
          />
          <span
            className="animate-silk-drift absolute left-[20%] h-3 w-2 rounded-full bg-[#F1D49B]/40"
            style={{ animationDelay: "0s" }}
          />
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F1D49B]/40 bg-[#0C1026]/95 text-[#F1D49B] shadow-md backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#F1D49B] text-[#0C1026] px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#E8C988]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 shadow-2xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#F1D49B]/30" />

            {/* Arabic Bismillah Blessing */}
            <p className="relative z-10 font-serif-cormorant text-base sm:text-lg text-[#F1D49B]" dir="rtl">
              {data.sacredVerse || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"}
            </p>

            <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase text-[#E8C988] tracking-[0.24em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <div className="relative z-10 flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#F1D49B]">
                {data.headline || "Noura & Sultan"}
              </h1>
            </div>

            <p className="relative z-10 font-script-vibes text-2xl sm:text-3xl font-normal text-[#E8C988]">
              {data.subheadline || "Joyfully invite you to their wedding celebration"}
            </p>

            <span className="relative z-10 font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#F1D49B] tabular-nums">
              {formattedDate}
            </span>

            {/* Palace Sea Terrace Image */}
            <div className="relative z-10 w-full max-w-[220px] rounded-lg overflow-hidden border border-[#F1D49B]/40 bg-[#1F2440] shadow-md">
              <img
                src={DEFAULT_ARCH_IMAGE}
                alt={data.venue?.name || "Emirates Palace Sea Terrace"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#F1D49B]">
                {data.venue?.name || "Emirates Palace"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#E8C988]">
                {data.venue?.city || "Abu Dhabi, UAE"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#E8C988] transition-colors hover:text-[#F1D49B]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 shadow-xl backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#F1D49B]/30 py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#F1D49B] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#FDFBF7]/70">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#F1D49B] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#FDFBF7]/70">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#F1D49B] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#FDFBF7]/70">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#F1D49B] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#FDFBF7]/70">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
                Sunset on the Gulf
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#F1D49B]/30 shadow-inner bg-[#1F2440]">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#E8C988] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#F1D49B]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#FDFBF7]/85 px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 shadow-xl backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#F1D49B]/30 aspect-square shadow-sm transition-all hover:scale-[1.02] hover:border-[#F1D49B]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#0C1026]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#F1D49B]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE EVENING (VERTICAL TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#F1D49B]/40 bg-[#1F2440]/90 shadow-2xl backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
                The Evening
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#E8C988]">
                A sunset celebration overlooking the Arabian Gulf.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#F1D49B] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#F1D49B] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#E8C988] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#FDFBF7]/80">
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
            className="gsap-reveal-section relative rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 p-6 text-center flex flex-col items-center gap-3 shadow-xl backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#1F2440] border border-[#F1D49B] flex items-center justify-center font-script-vibes text-2xl text-[#F1D49B] shadow-inner">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
              {data.dressCode?.title || "Sunset Gold & Evening Formal"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#FDFBF7]/85 px-2 text-pretty">
              {data.dressCode?.note ||
                "Formal evening attire in sunset champagne, gilded gold, twilight navy, and ivory."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#1F2440] border border-[#F1D49B]" title="Twilight Navy" />
              <span className="w-6 h-6 rounded-full bg-[#F1D49B] border border-[#E8C988]" title="Sunset Gold" />
              <span className="w-6 h-6 rounded-full bg-[#E8C988] border border-[#F1D49B]" title="Champagne" />
              <span className="w-6 h-6 rounded-full bg-[#FDFBF7] border border-[#F1D49B]" title="Ivory Silk" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 p-6 text-center flex flex-col items-center gap-4 shadow-xl backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
              {data.venue?.name || "Emirates Palace"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#F1D49B]/30 shadow-md">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Emirates Palace Abu Dhabi"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#FDFBF7]/85 px-2 text-pretty">
              {data.venue?.addressLine1 || "West Corniche Road, Abu Dhabi, UAE."} Valet parking &amp; VIP reception at Main Palace Portico.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F1D49B] bg-[#F1D49B] text-[#0C1026] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#E8C988] hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 p-6 text-center flex flex-col items-center gap-5 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#F1D49B]/30 bg-[#1F2440] p-4 text-left flex flex-col gap-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#F1D49B] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#F1D49B]/40 bg-[#0C1026] px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#E8C988]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#FDFBF7]/85">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#F1D49B] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0 text-[#F1D49B]" />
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
            className="gsap-reveal-section relative rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 p-6 text-center flex flex-col items-center gap-5 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#F1D49B]/30 bg-[#1F2440] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#F1D49B] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#F1D49B] transition-transform duration-300 ${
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
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#F1D49B]/20 font-sans-montserrat text-xs leading-relaxed text-[#FDFBF7]/85">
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
            className="gsap-reveal-section relative rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/95 p-6 flex flex-col gap-4 shadow-2xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#F1D49B]/30" />

            <div className="relative z-10 text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
                {data.rsvp?.deadlineText || "Please reply by November 1st, 2027"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="relative z-10 flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FDFBF7]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Maha Al-Maktoum"
                    className="w-full rounded-lg border border-[#F1D49B]/40 bg-[#1F2440] px-3.5 py-2 font-sans-montserrat text-xs text-[#FDFBF7] placeholder:text-[#FDFBF7]/40 focus:border-[#F1D49B] focus:outline-hidden focus:ring-1 focus:ring-[#F1D49B]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FDFBF7]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="maha@example.com"
                    className="w-full rounded-lg border border-[#F1D49B]/40 bg-[#1F2440] px-3.5 py-2 font-sans-montserrat text-xs text-[#FDFBF7] placeholder:text-[#FDFBF7]/40 focus:border-[#F1D49B] focus:outline-hidden focus:ring-1 focus:ring-[#F1D49B]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FDFBF7]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#F1D49B] bg-[#F1D49B] text-[#0C1026] shadow-sm"
                          : "border-[#F1D49B]/40 bg-[#1F2440] text-[#FDFBF7] hover:border-[#F1D49B]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#F1D49B] bg-[#F1D49B] text-[#0C1026] shadow-sm"
                          : "border-[#F1D49B]/40 bg-[#1F2440] text-[#FDFBF7] hover:border-[#F1D49B]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#FDFBF7]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Special requests or warm wishes"
                    className="w-full rounded-lg border border-[#F1D49B]/40 bg-[#1F2440] px-3.5 py-2 font-sans-montserrat text-xs text-[#FDFBF7] placeholder:text-[#FDFBF7]/40 focus:border-[#F1D49B] focus:outline-hidden focus:ring-1 focus:ring-[#F1D49B]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#F1D49B] text-[#0C1026] px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#E8C988] hover:scale-[1.02] active:scale-98"
                >
                  Confirm RSVP
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 text-center flex flex-col items-center gap-2.5 py-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1D49B]/20 text-[#F1D49B] border border-[#F1D49B]/30 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#F1D49B]">
                  Shukran, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#FDFBF7]/85 px-3">
                  {attending === "yes"
                    ? "Your response has been recorded. We cannot wait to celebrate with you in Abu Dhabi."
                    : "We will miss your presence and send our warmest blessings."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#E8C988] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#F1D49B]/40 bg-[#0C1026]/90 p-6 text-center flex flex-col items-center gap-3 shadow-xl backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#F1D49B]/30" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E8C988]">
              Questions &amp; Royal Concierge
            </span>
            <a
              href="mailto:celebrate@nourasultan2027.com"
              className="font-sans-montserrat text-xs text-[#F1D49B] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@nourasultan2027.com
            </a>
            <p className="font-sans-montserrat text-xs text-[#E8C988] tabular-nums hover:opacity-80">
              +971 2 690 9000
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#F1D49B] pt-2">
              {data.headline || "Noura & Sultan"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1026]/90 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#F1D49B]/40 bg-[#1F2440] p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#F1D49B] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F1D49B]/40 text-[#F1D49B] hover:bg-[#0C1026]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#F1D49B]/30"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default ArabianSunsetVeilRomance;
