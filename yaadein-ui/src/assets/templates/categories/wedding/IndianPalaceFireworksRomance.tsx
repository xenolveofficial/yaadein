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

// Royal Udaipur Lake Palace & Fireworks imagery
const DEFAULT_FRAME_BG =
  "/assets/templates/opening-videos/posters/indian-palace-fireworks-end.jpg";

const DEFAULT_ARCH_IMAGE =
  "https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&w=800&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1545232979-fbf68fe9b10d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
];

export function IndianPalaceFireworksRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-indian-palace-fireworks");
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

  // Couple names monogram (e.g., A & R)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "A"}&${parts[1][0] || "R"}`;
    }
    return "A&R";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "12 · 18 · 2027";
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
      selectedEventIds: ["wedding-celebration"],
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
      { time: "11:00 AM", title: "Haldi & Mehndi", description: "Auspicious yellow hues & marigold swirls by the pool." },
      { time: "6:30 PM", title: "Sangeet & Cocktails", description: "Royal courtyard performances, dinner & celebrations." },
      { time: "4:00 PM", title: "Baraat & Phere", description: "Royal procession followed by sacred vows by Lake Pichola." },
      { time: "8:00 PM", title: "Grand Reception", description: "Dinner, fireworks, and live midnight Sufi ensemble." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Winter 2023 · Lake Pichola",
        title: "The Lake City Spark",
        description:
          "Two conversations beneath the carved jharokhas of Udaipur led to a lifetime of shared dreams and laughter.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "October 2026 · Aravalli Hills",
        title: "Stars Over the Palace",
        description:
          "As golden lanterns illuminated the night sky above the hills, Rohan asked Ananya for forever.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[0], caption: "Udaipur Lake Palace Twilight" },
      { src: DEFAULT_STORY_IMAGES[1], caption: "Royal Mandap by the Water" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Courtyard Fireworks & Festivities" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Ananya & Rohan Celebration" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Taj Lake Palace",
        tag: "Udaipur · Lake Pichola",
        description:
          "Iconic floating marble palace with private boat transfers, heritage royal suites, and panoramic lake views.",
        bookingNote: "Use code ROYALUDAIPUR27 for guest reservations.",
      },
      {
        name: "The Oberoi Udaivilas",
        tag: "Udaipur · Lake Pichola Banks",
        description:
          "Spectacular palace architecture with sprawling courtyards, reflection pools, and world-class luxury amenities.",
        bookingNote: "Private boat shuttle to wedding venue included.",
      },
      {
        name: "Fateh Garh Udaipur",
        tag: "Udaipur · Aravalli Ridge",
        description:
          "Heritage hilltop retreat offering panoramic valley views, royal Rajasthani hospitality, and serene courtyards.",
        bookingNote: "Concierge transfer to Raj Niwas Lake Palace available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we reach Raj Niwas Lake Palace?",
        answer:
          "Private luxury boats will escort guests across Lake Pichola from the City Palace jetty starting at 3:15 PM.",
      },
      {
        question: "What is the dress code for the functions?",
        answer:
          "Traditional Royal Indian Attire or Black Tie. Vibrant pastels for Mehndi/Haldi, and Royal Navy, Crimson & Antique Gold for Sangeet and Phere.",
      },
      {
        question: "What will the winter weather be like in Udaipur?",
        answer:
          "Days are pleasantly warm (24°C / 75°F) while evenings by the lake become crisp (12°C / 54°F). Shawls or evening jackets are recommended.",
      },
      {
        question: "Is luggage assistance and parking available?",
        answer:
          "Yes, valet parking and full luggage concierge services are available at the main jetty upon arrival.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'indian-palace-fireworks'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "indian-palace-fireworks"}
      headline={data.headline || "Ananya & Rohan"}
      eyebrow={data.eyebrow || "TOGETHER WITH THEIR FAMILIES"}
      displayDate={data.displayDate || "DECEMBER 18, 2027"}
      displayTime={data.displayTime || "UDAIPUR, RAJASTHAN"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#0B1640] font-sans-montserrat antialiased text-[#F3E7CC] selection:bg-[#D4AF6A] selection:text-[#0B1640] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes palaceBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.018); }
            }
            @keyframes goldSparkle {
              0%, 100% { opacity: 0.35; transform: scale(0.9); }
              50% { opacity: 0.95; transform: scale(1.25); }
            }
            @keyframes petalDrift {
              0% { transform: translateY(-10vh) translateX(0px) rotate(0deg); opacity: 0; }
              20% { opacity: 0.65; }
              80% { opacity: 0.5; }
              100% { transform: translateY(105vh) translateX(24px) rotate(180deg); opacity: 0; }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            .animate-palace-breathe {
              animation: palaceBreathe 18s ease-in-out infinite;
            }
            .animate-gold-sparkle {
              animation: goldSparkle 3.8s ease-in-out infinite;
            }
            .animate-petal-drift {
              animation: petalDrift 16s linear infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Persistent 4-Sided Royal Navy & Golden Palace Frame */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B1640]" aria-hidden="true">
          <img
            src={DEFAULT_FRAME_BG}
            alt=""
            className="animate-palace-breathe h-full w-full object-cover object-center opacity-85"
          />
          {/* Subtle gold sparkles and rose petals */}
          <span className="animate-gold-sparkle absolute top-[16%] left-[12%] h-1.5 w-1.5 rounded-full bg-[#D4AF6A]" />
          <span
            className="animate-gold-sparkle absolute top-[22%] right-[14%] h-1.5 w-1.5 rounded-full bg-[#ECD49A]"
            style={{ animationDelay: "1.6s" }}
          />
          <span
            className="animate-gold-sparkle absolute bottom-[20%] left-[15%] h-1.5 w-1.5 rounded-full bg-[#D4AF6A]"
            style={{ animationDelay: "2.4s" }}
          />
          <span
            className="animate-petal-drift absolute left-[20%] h-3 w-2 rounded-full bg-[#E9B9BF]/50"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="animate-petal-drift absolute right-[25%] h-2.5 w-2 rounded-full bg-[#D4AF6A]/50"
            style={{ animationDelay: "5s" }}
          />
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF6A]/60 bg-[#070F2E]/95 text-[#D4AF6A] shadow-md backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#D4AF6A] text-[#070F2E] px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#ECD49A]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#D4AF6A]/50 bg-[#0B1640]/90 shadow-2xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4AF6A]/30" />

            {/* Auspicious Ganesh / Blessing Note */}
            <span className="relative z-10 font-sans-montserrat text-[10px] sm:text-[11px] font-semibold uppercase text-[#ECD49A] tracking-[0.24em]">
              {data.sacredVerse || "॥ श्री गणेशाय नमः ॥"}
            </span>

            <span className="relative z-10 font-sans-montserrat text-[10px] font-semibold uppercase text-[#F3E7CC]/80 tracking-[0.22em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <div className="relative z-10 flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#D4AF6A]">
                {data.headline || "Ananya & Rohan"}
              </h1>
            </div>

            <p className="relative z-10 font-script-vibes text-2xl sm:text-3xl font-normal text-[#ECD49A]">
              {data.subheadline || "Joyfully invite you to celebrate their wedding"}
            </p>

            <span className="relative z-10 font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#D4AF6A] tabular-nums">
              {formattedDate}
            </span>

            {/* Lake Palace Arched Image */}
            <div className="relative z-10 w-full max-w-[220px] rounded-lg overflow-hidden border border-[#D4AF6A]/50 bg-[#070F2E] shadow-md">
              <img
                src={DEFAULT_ARCH_IMAGE}
                alt={data.venue?.name || "Raj Niwas Lake Palace Udaipur"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#D4AF6A]">
                {data.venue?.name || "Raj Niwas Lake Palace"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#ECD49A]">
                {data.venue?.city || "Udaipur, Rajasthan"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#ECD49A] transition-colors hover:text-[#D4AF6A]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/90 shadow-xl backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#D4AF6A]/30 py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#D4AF6A] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#F3E7CC]/70">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#D4AF6A] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#F3E7CC]/70">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#D4AF6A] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#F3E7CC]/70">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#D4AF6A] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#F3E7CC]/70">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#D4AF6A]/50 bg-[#0B1640]/90 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
                Royal Romance
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#D4AF6A]/50 shadow-inner bg-[#070F2E]">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#ECD49A] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#D4AF6A]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#F3E7CC]/85 px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/90 shadow-xl backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#D4AF6A]/40 bg-[#0B1640] aspect-square shadow-sm transition-all hover:scale-[1.02] hover:border-[#D4AF6A]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#070F2E]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-[#D4AF6A]" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE FUNCTIONS (VERTICAL TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#D4AF6A]/50 bg-[#111F55]/90 shadow-2xl backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
                The Celebrations
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#ECD49A]">
                Four joyous days in the Lake City of Udaipur.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#D4AF6A] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#D4AF6A] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#ECD49A] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#F3E7CC]/85">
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
            className="gsap-reveal-section relative rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/90 p-6 text-center flex flex-col items-center gap-3 shadow-xl backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#0B1640] border border-[#D4AF6A] flex items-center justify-center font-script-vibes text-2xl text-[#D4AF6A] shadow-inner">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
              {data.dressCode?.title || "Royal Velvet & Silk"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#F3E7CC]/85 px-2 text-pretty">
              {data.dressCode?.note ||
                "Traditional Indian royal attire or black-tie in midnight navy, antique gold, blush rose, and ivory."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#0B1640] border border-[#D4AF6A]" title="Midnight Navy" />
              <span className="w-6 h-6 rounded-full bg-[#D4AF6A] border border-[#ECD49A]" title="Antique Gold" />
              <span className="w-6 h-6 rounded-full bg-[#E9B9BF] border border-[#D4AF6A]" title="Blush Rose" />
              <span className="w-6 h-6 rounded-full bg-[#F3E7CC] border border-[#D4AF6A]" title="Royal Ivory" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#D4AF6A]/50 bg-[#0B1640]/90 p-6 text-center flex flex-col items-center gap-4 shadow-xl backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
              {data.venue?.name || "Raj Niwas Lake Palace"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#D4AF6A]/50 shadow-md">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Raj Niwas Lake Palace Udaipur"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#F3E7CC]/85 px-2 text-pretty">
              {data.venue?.addressLine1 || "Lake Pichola, Udaipur, Rajasthan."} Private boat transfers from City Palace Jetty starting at 3:15 PM.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4AF6A] bg-[#D4AF6A] text-[#070F2E] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#ECD49A] hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/90 p-6 text-center flex flex-col items-center gap-5 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#D4AF6A]/40 bg-[#0B1640] p-4 text-left flex flex-col gap-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#D4AF6A] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#D4AF6A]/40 bg-[#070F2E] px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#ECD49A]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#F3E7CC]/85">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#ECD49A] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" />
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
            className="gsap-reveal-section relative rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/90 p-6 text-center flex flex-col items-center gap-5 shadow-xl backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#D4AF6A]/40 bg-[#0B1640] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#ECD49A] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#D4AF6A] transition-transform duration-300 ${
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
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#D4AF6A]/30 font-sans-montserrat text-xs leading-relaxed text-[#F3E7CC]/85">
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
            className="gsap-reveal-section relative rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/95 p-6 flex flex-col gap-4 shadow-2xl backdrop-blur-xs"
          >
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4AF6A]/30" />

            <div className="relative z-10 text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
                {data.rsvp?.deadlineText || "Please reply by November 1st, 2027"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="relative z-10 flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#F3E7CC]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full rounded-lg border border-[#D4AF6A]/40 bg-[#0B1640] px-3.5 py-2 font-sans-montserrat text-xs text-[#F3E7CC] placeholder:text-[#F3E7CC]/40 focus:border-[#D4AF6A] focus:outline-hidden focus:ring-1 focus:ring-[#D4AF6A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#F3E7CC]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full rounded-lg border border-[#D4AF6A]/40 bg-[#0B1640] px-3.5 py-2 font-sans-montserrat text-xs text-[#F3E7CC] placeholder:text-[#F3E7CC]/40 focus:border-[#D4AF6A] focus:outline-hidden focus:ring-1 focus:ring-[#D4AF6A]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#F3E7CC]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#070F2E] shadow-sm"
                          : "border-[#D4AF6A]/40 bg-[#0B1640] text-[#F3E7CC] hover:border-[#D4AF6A]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#070F2E] shadow-sm"
                          : "border-[#D4AF6A]/40 bg-[#0B1640] text-[#F3E7CC] hover:border-[#D4AF6A]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#F3E7CC]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Vegetarian / Jain or favorite Sangeet track"
                    className="w-full rounded-lg border border-[#D4AF6A]/40 bg-[#0B1640] px-3.5 py-2 font-sans-montserrat text-xs text-[#F3E7CC] placeholder:text-[#F3E7CC]/40 focus:border-[#D4AF6A] focus:outline-hidden focus:ring-1 focus:ring-[#D4AF6A]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#D4AF6A] text-[#070F2E] px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#ECD49A] hover:scale-[1.02] active:scale-98"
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
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D4AF6A]/20 text-[#D4AF6A] border border-[#D4AF6A]/40 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#D4AF6A]">
                  Dhanyavaad, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#F3E7CC]/85 px-3">
                  {attending === "yes"
                    ? "Your response has been recorded. We cannot wait to celebrate with you in Udaipur."
                    : "We will miss your presence and look forward to celebrating soon."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#ECD49A] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#D4AF6A]/50 bg-[#070F2E]/90 p-6 text-center flex flex-col items-center gap-3 shadow-xl backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#D4AF6A]/40" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ECD49A]">
              Questions &amp; Royal Concierge
            </span>
            <a
              href="mailto:celebrate@ananyarohan2027.in"
              className="font-sans-montserrat text-xs text-[#D4AF6A] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@ananyarohan2027.in
            </a>
            <p className="font-sans-montserrat text-xs text-[#ECD49A] tabular-nums hover:opacity-80">
              +91 294 243 1245
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#D4AF6A] pt-2">
              {data.headline || "Ananya & Rohan"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#070F2E]/90 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#D4AF6A]/60 bg-[#0B1640] p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#D4AF6A] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF6A]/40 text-[#D4AF6A] hover:bg-[#070F2E]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#D4AF6A]/40"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default IndianPalaceFireworksRomance;
