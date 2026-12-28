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

const DEFAULT_ARCH_IMAGE =
  "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1545232979-fbf68fe9b10d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
];

export function LotusPalaceJaipurRomance({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  onRsvpSubmit,
}: TemplateProps) {
  const story = resolveStory(data, "wedding-lotus-palace");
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

  // Couple names monogram (e.g., A & K)
  const monogram = useMemo(() => {
    const parts = (data.headline || "").split(/&|and|\+/i).map((s) => s.trim());
    if (parts.length >= 2) {
      return `${parts[0][0] || "A"}&${parts[1][0] || "K"}`;
    }
    return "A&K";
  }, [data.headline]);

  // Formatted date tokens
  const formattedDate = useMemo(() => {
    const d = new Date(data.primaryDateISO);
    if (isNaN(d.getTime())) return "02 · 14 · 2027";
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
      selectedEventIds: ["wedding-functions"],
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
      { time: "10:30 AM", title: "Haldi & Phoolon Ki Holi", description: "Marigold showers & auspicious turmeric blessing." },
      { time: "4:00 PM", title: "Mehndi & High Tea", description: "Henna artists, sitar melodies & Rajasthani treats." },
      { time: "7:00 PM", title: "Sangeet & Cocktails", description: "Palace courtyard dance, live Sufi band & dinner." },
      { time: "4:30 PM", title: "Baraat & Royal Phere", description: "Grand elephant procession followed by sacred vows." },
    ];
  }, [story.scheduleDays]);

  const storyMoments = useMemo(() => {
    return [
      {
        tag: "Spring 2024 · Pink City",
        title: "The Jaipur Encounter",
        description:
          "Beneath the scalloped arches of the City Palace, a brief introduction blossomed into endless shared journeys.",
        imageUrl: DEFAULT_STORY_IMAGES[0],
      },
      {
        tag: "November 2026 · Amer Fort",
        title: "Under Amber Stars",
        description:
          "Surrounded by thousands of flickering clay lamps on a starlit terrace, Kabir asked Anaya for forever.",
        imageUrl: DEFAULT_STORY_IMAGES[1],
      },
    ];
  }, []);

  const galleryItems = useMemo(() => {
    return [
      { src: DEFAULT_STORY_IMAGES[0], caption: "Jaipur Palace Courtyard Twilight" },
      { src: DEFAULT_STORY_IMAGES[1], caption: "Lotus Mandap Decor" },
      { src: DEFAULT_STORY_IMAGES[2], caption: "Sangeet Under the Starlight" },
      { src: DEFAULT_STORY_IMAGES[3], caption: "Anaya & Kabir Portrait" },
    ];
  }, []);

  const accommodations = useMemo(() => {
    if (story.hotels?.length) return story.hotels;
    return [
      {
        name: "Rambagh Palace",
        tag: "Jaipur · Bhawani Singh Road",
        description:
          "The jewel of Jaipur, offering restored royal suites, lush peacock gardens, and legendary Rajasthani hospitality.",
        bookingNote: "Use code LOTUSJAIPUR27 for private guest rates.",
      },
      {
        name: "Jai Mahal Palace",
        tag: "Jaipur · Civil Lines",
        description:
          "18th-century Indo-Saracenic palace set amidst 18 acres of landscaped Mughal gardens with luxury pool amenities.",
        bookingNote: "Complimentary shuttle to all wedding functions.",
      },
      {
        name: "Fairmont Jaipur",
        tag: "Jaipur · Kukas",
        description:
          "Grand fortress-inspired luxury palace with grand courtyards, traditional folk performances, and spa retreat.",
        bookingNote: "Airport transfer assistance from Jaipur (JAI) available.",
      },
    ];
  }, [story.hotels]);

  const faqs = useMemo(() => {
    if (story.faqs?.length) return story.faqs;
    return [
      {
        question: "How do we get to Rambagh Palace?",
        answer:
          "Chauffeured cars and vintage transfers will be stationed at Jaipur International Airport (JAI) for all arriving guests.",
      },
      {
        question: "What is the dress code for each day?",
        answer:
          "Day 1: Vibrant Yellows & Florals for Haldi/Mehndi. Day 2: Royal Gold & Shimmer for Sangeet. Day 3: Traditional Rajputana Royal or Velvet Black Tie.",
      },
      {
        question: "What is the weather like in Jaipur during February?",
        answer:
          "February in Jaipur is pleasant and sunny during the day (25°C / 77°F) and pleasantly cool in the evenings (13°C / 55°F).",
      },
      {
        question: "Are child-care and concierge services provided?",
        answer:
          "Yes, a dedicated guest hospitality desk and concierge will be available throughout all celebration days.",
      },
    ];
  }, [story.faqs]);

  // Default opening reveal is video reveal 'indian-palace-fireworks' or 'blush-petals'
  const activeRevealStyle = revealOverride || (data.openingVideo?.enabled ? "video" : "video");

  return (
    <RevealOverlay
      key={replayKey}
      styleType={activeRevealStyle}
      openingVideoId={data.openingVideo?.videoId || "indian-palace-fireworks"}
      headline={data.headline || "Anaya & Kabir"}
      eyebrow={data.eyebrow || "॥ श्री गणेशाय नमः ॥"}
      displayDate={data.displayDate || "FEBRUARY 14, 2027"}
      displayTime={data.displayTime || "JAIPUR, RAJASTHAN"}
      autoSkipInEdit={mode === "edit" || mode === "preview"}
    >
      <div className="relative min-h-screen w-full bg-[#FBF3EC] font-sans-montserrat antialiased text-[#5C1626] selection:bg-[#E9CF95] selection:text-[#5C1626] overflow-x-hidden">
        {/* Custom Keyframe Animations */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @keyframes lotusBreathe {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.015); }
            }
            @keyframes goldShimmer {
              0%, 100% { opacity: 0.3; transform: scale(0.9); }
              50% { opacity: 0.9; transform: scale(1.2); }
            }
            @keyframes rosePetalDrift {
              0% { transform: translateY(-8vh) translateX(0px) rotate(0deg); opacity: 0; }
              20% { opacity: 0.65; }
              80% { opacity: 0.5; }
              100% { transform: translateY(105vh) translateX(26px) rotate(160deg); opacity: 0; }
            }
            @keyframes scrollBob {
              0%, 100% { transform: translateY(0px); opacity: 0.95; }
              50% { transform: translateY(5px); opacity: 1; }
            }
            .animate-lotus-breathe {
              animation: lotusBreathe 18s ease-in-out infinite;
            }
            .animate-gold-shimmer {
              animation: goldShimmer 3.8s ease-in-out infinite;
            }
            .animate-rose-drift {
              animation: rosePetalDrift 15s linear infinite;
            }
            .animate-scroll-bob {
              animation: scrollBob 2.4s ease-in-out infinite;
            }
          `,
          }}
        />

        {/* Ambient Shimmer & Petals */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#FBF3EC]" aria-hidden="true">
          <span className="animate-gold-shimmer absolute top-[15%] left-[10%] h-1.5 w-1.5 rounded-full bg-[#A9803F]" />
          <span
            className="animate-gold-shimmer absolute top-[22%] right-[12%] h-1.5 w-1.5 rounded-full bg-[#E9CF95]"
            style={{ animationDelay: "1.5s" }}
          />
          <span
            className="animate-gold-shimmer absolute bottom-[18%] left-[14%] h-1.5 w-1.5 rounded-full bg-[#A9803F]"
            style={{ animationDelay: "2.3s" }}
          />
          <span
            className="animate-rose-drift absolute left-[18%] h-3 w-2 rounded-full bg-[#F1D6D8]"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="animate-rose-drift absolute right-[22%] h-2.5 w-2 rounded-full bg-[#E9CF95]/60"
            style={{ animationDelay: "5.5s" }}
          />
        </div>

        {/* Floating Top-Right Controls (Replay + RSVP) */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label="Replay opening reveal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#A9803F]/40 bg-white/95 text-[#7A2E40] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <a
            href="#rsvp"
            className="inline-flex items-center justify-center rounded-full bg-[#7A2E40] text-white px-4 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-transform hover:scale-105 active:scale-95 hover:bg-[#5C1626]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-4 rounded-xl border border-[#A9803F]/40 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            {/* Auspicious Ganesh Note */}
            <span className="font-sans-montserrat text-[10px] sm:text-[11px] font-semibold uppercase text-[#A9803F] tracking-[0.24em]">
              {data.sacredVerse || "॥ श्री गणेशाय नमः ॥"}
            </span>

            <span className="font-sans-montserrat text-[10px] font-semibold uppercase text-[#7A2E40]/75 tracking-[0.22em]">
              {data.eyebrow || "Together With Their Families"}
            </span>

            <div className="flex flex-col items-center gap-1">
              <h1 className="font-script-vibes text-5xl sm:text-6xl font-normal leading-tight text-[#7A2E40]">
                {data.headline || "Anaya & Kabir"}
              </h1>
            </div>

            <p className="font-script-vibes text-2xl sm:text-3xl font-normal text-[#A9803F]">
              {data.subheadline || "Invite you to celebrate their wedding in Jaipur"}
            </p>

            <span className="font-sans-montserrat text-xs font-semibold uppercase tracking-[0.26em] text-[#7A2E40] tabular-nums">
              {formattedDate}
            </span>

            {/* Jaipur Palace Arched Image */}
            <div className="w-full max-w-[220px] rounded-lg overflow-hidden border border-[#A9803F]/35 shadow-xs">
              <img
                src={DEFAULT_ARCH_IMAGE}
                alt={data.venue?.name || "Rambagh Palace in Jaipur"}
                className="w-full h-32 object-cover"
              />
            </div>

            <div className="flex flex-col items-center gap-1 pt-1">
              <span className="font-script-vibes text-2xl text-[#7A2E40]">
                {data.venue?.name || "Rambagh Palace"}
              </span>
              <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#A9803F]">
                {data.venue?.city || "Jaipur, Rajasthan"}
              </span>
            </div>

            <a
              href="#countdown"
              className="animate-scroll-bob mt-2 flex flex-col items-center gap-1 text-[#7A2E40]/70 transition-colors hover:text-[#7A2E40]"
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
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-3.5 rounded-xl border border-[#A9803F]/35 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
              Counting Down
            </span>

            <div className="w-full grid grid-cols-4 divide-x divide-[#A9803F]/25 py-2">
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#7A2E40] tabular-nums">
                  {timeLeft.days}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#7A2E40]/70">
                  Days
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#7A2E40] tabular-nums">
                  {timeLeft.hours}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#7A2E40]/70">
                  Hrs
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#7A2E40] tabular-nums">
                  {timeLeft.minutes}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#7A2E40]/70">
                  Min
                </span>
              </div>
              <div className="flex flex-col items-center px-1">
                <span className="font-sans-montserrat text-xl sm:text-2xl font-semibold text-[#7A2E40] tabular-nums">
                  {timeLeft.seconds}
                </span>
                <span className="font-sans-montserrat text-[9px] uppercase tracking-wider text-[#7A2E40]/70">
                  Sec
                </span>
              </div>
            </div>
          </section>

          {/* 3. OUR STORY SECTION */}
          <section
            id="story"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-6 gap-6 rounded-xl border border-[#A9803F]/35 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
                Pink City Romance
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
                Our Story
              </h2>
            </div>

            {storyMoments.map((moment, idx) => (
              <article key={idx} className="gsap-stagger-item flex flex-col items-center gap-2.5 w-full">
                <div className="w-full max-w-[240px] h-44 rounded-t-full rounded-b-md overflow-hidden border border-[#A9803F]/35 shadow-xs">
                  <img
                    src={moment.imageUrl}
                    alt={moment.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <span className="font-sans-montserrat text-[10px] uppercase tracking-widest text-[#A9803F] pt-1">
                  {moment.tag}
                </span>
                <h3 className="font-script-vibes text-2xl sm:text-3xl text-[#7A2E40]">
                  {moment.title}
                </h3>
                <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#5C1626]/85 px-2 text-pretty">
                  {moment.description}
                </p>
              </article>
            ))}
          </section>

          {/* 4. GALLERY SECTION */}
          <section
            id="gallery"
            className="gsap-reveal-section relative flex flex-col items-center text-center p-5 gap-4 rounded-xl border border-[#A9803F]/35 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
              Gallery
            </h2>

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImg(item)}
                  className="gsap-stagger-item group relative cursor-pointer overflow-hidden rounded-lg border border-[#A9803F]/35 aspect-square shadow-xs transition-all hover:scale-[1.02] hover:border-[#7A2E40]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#7A2E40]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 5. THE FUNCTIONS (TIMELINE) */}
          <section
            id="events"
            className="gsap-reveal-section relative flex flex-col items-center p-6 gap-4 rounded-xl border border-[#A9803F]/35 bg-white/95 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col items-center gap-1">
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
                The Functions
              </h2>
              <p className="font-sans-montserrat text-[11px] text-[#A9803F]">
                Four days of royal celebration in Jaipur.
              </p>
            </div>

            <div className="w-full flex flex-col gap-4 text-left pt-2">
              {timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item grid grid-cols-[68px_20px_1fr] items-start gap-2.5"
                >
                  <span className="font-sans-montserrat text-xs sm:text-sm font-semibold text-[#7A2E40] tabular-nums text-right">
                    {ev.time}
                  </span>
                  <div className="flex justify-center pt-0.5">
                    <Heart className="h-3.5 w-3.5 text-[#A9803F] fill-current" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-script-vibes text-xl sm:text-2xl text-[#7A2E40] leading-none">
                      {ev.title}
                    </h3>
                    <p className="font-sans-montserrat text-[11px] leading-snug text-[#5C1626]/85">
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
            className="gsap-reveal-section relative rounded-xl border border-[#A9803F]/35 bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-11 h-11 rounded-full bg-[#FBF3EC] border border-[#A9803F] flex items-center justify-center font-script-vibes text-2xl text-[#7A2E40] shadow-xs">
              {monogram}
            </div>
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
              Dress Code
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
              {data.dressCode?.title || "Rajputana Royalty & Pastels"}
            </h2>
            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#5C1626]/85 px-2 text-pretty">
              {data.dressCode?.note ||
                "Traditional Indian royal attire and festive pastels in rose blush, antique gold, deep wine, and ivory."}
            </p>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <span className="w-6 h-6 rounded-full bg-[#F1D6D8] border border-[#A9803F]" title="Rose Blush" />
              <span className="w-6 h-6 rounded-full bg-[#A9803F] border border-[#E9CF95]" title="Antique Gold" />
              <span className="w-6 h-6 rounded-full bg-[#7A2E40] border border-[#A9803F]" title="Deep Wine" />
              <span className="w-6 h-6 rounded-full bg-white border border-[#A9803F]" title="Ivory Silk" />
            </div>
          </section>

          {/* 7. VENUE & TRAVEL */}
          <section
            id="venue"
            className="gsap-reveal-section relative rounded-xl border border-[#A9803F]/35 bg-white/95 p-6 text-center flex flex-col items-center gap-4 shadow-sm backdrop-blur-xs"
          >
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
              Venue &amp; Travel
            </span>
            <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
              {data.venue?.name || "Rambagh Palace"}
            </h2>

            <div className="w-full rounded-lg overflow-hidden border border-[#A9803F]/35 shadow-xs">
              <img
                src={DEFAULT_STORY_IMAGES[2]}
                alt={data.venue?.name || "Rambagh Palace Jaipur"}
                className="w-full h-40 object-cover"
              />
            </div>

            <p className="font-sans-montserrat text-xs sm:text-[13px] leading-relaxed text-[#5C1626]/85 px-2 text-pretty">
              {data.venue?.addressLine1 || "Bhawani Singh Road, Jaipur, Rajasthan."} Chauffeur arrivals from airport from 11:00 AM.
            </p>

            <a
              href={buildMapsLink(data.venue.mapQueryOrUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#7A2E40] text-[#7A2E40] px-5 py-2 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-xs transition-all hover:bg-[#7A2E40] hover:text-white hover:scale-105 active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open Map</span>
            </a>
          </section>

          {/* 8. ACCOMMODATIONS (STAYS) */}
          <section
            id="accommodations"
            className="gsap-reveal-section relative rounded-xl border border-[#A9803F]/35 bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
                Where To Rest
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
                Accommodations
              </h2>
            </div>

            <div className="flex flex-col gap-3.5 w-full">
              {accommodations.map((hotel, idx) => (
                <div
                  key={idx}
                  className="gsap-stagger-item rounded-lg border border-[#A9803F]/30 bg-[#FBF3EC] p-4 text-left flex flex-col gap-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-script-vibes text-2xl text-[#7A2E40] leading-tight">
                      {hotel.name}
                    </h3>
                    {hotel.tag && (
                      <span className="rounded-full border border-[#A9803F]/40 bg-white px-2.5 py-0.5 font-sans-montserrat text-[9px] uppercase tracking-wider text-[#7A2E40]">
                        {hotel.tag}
                      </span>
                    )}
                  </div>
                  <p className="font-sans-montserrat text-xs leading-relaxed text-[#5C1626]/85">
                    {hotel.description}
                  </p>
                  {hotel.bookingNote && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#7A2E40] font-semibold">
                      <Hotel className="h-3.5 w-3.5 shrink-0 text-[#A9803F]" />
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
            className="gsap-reveal-section relative rounded-xl border border-[#A9803F]/35 bg-white/95 p-6 text-center flex flex-col items-center gap-5 shadow-sm backdrop-blur-xs"
          >
            <div className="flex flex-col items-center gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
                Helpful Details
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
                Frequently Asked
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 w-full text-left">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="gsap-stagger-item overflow-hidden rounded-lg border border-[#A9803F]/30 bg-[#FBF3EC] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 focus:outline-hidden"
                    >
                      <span className="font-sans-montserrat text-xs font-semibold text-[#7A2E40] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#7A2E40] transition-transform duration-300 ${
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
                          <div className="px-3.5 pb-3.5 pt-1 border-t border-[#A9803F]/25 font-sans-montserrat text-xs leading-relaxed text-[#5C1626]/85">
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
            className="gsap-reveal-section relative rounded-xl border border-[#A9803F]/35 bg-white/95 p-6 flex flex-col gap-4 shadow-sm backdrop-blur-xs"
          >
            <div className="text-center flex flex-col gap-1">
              <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
                {data.rsvp?.deadlineText || "Please reply by January 10th, 2027"}
              </span>
              <h2 className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40]">
                R.S.V.P.
              </h2>
            </div>

            {!submitted ? (
              <form onSubmit={handleRsvpSubmit} className="flex flex-col gap-3.5 pt-1">
                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#5C1626]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Riya Singhania"
                    className="w-full rounded-lg border border-[#A9803F]/40 bg-[#FBF3EC] px-3.5 py-2 font-sans-montserrat text-xs text-[#5C1626] placeholder:text-[#5C1626]/40 focus:border-[#7A2E40] focus:outline-hidden focus:ring-1 focus:ring-[#7A2E40]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#5C1626]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="riya@example.com"
                    className="w-full rounded-lg border border-[#A9803F]/40 bg-[#FBF3EC] px-3.5 py-2 font-sans-montserrat text-xs text-[#5C1626] placeholder:text-[#5C1626]/40 focus:border-[#7A2E40] focus:outline-hidden focus:ring-1 focus:ring-[#7A2E40]"
                  />
                </label>

                <div className="flex flex-col gap-1.5 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#5C1626]">
                    Attendance
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending("yes")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "yes"
                          ? "border-[#7A2E40] bg-[#7A2E40] text-white shadow-sm"
                          : "border-[#A9803F]/40 bg-[#FBF3EC] text-[#5C1626] hover:border-[#7A2E40]"
                      }`}
                    >
                      Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending("no")}
                      className={`flex items-center justify-center rounded-full border px-3 py-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        attending === "no"
                          ? "border-[#7A2E40] bg-[#7A2E40] text-white shadow-sm"
                          : "border-[#A9803F]/40 bg-[#FBF3EC] text-[#5C1626] hover:border-[#7A2E40]"
                      }`}
                    >
                      Declines
                    </button>
                  </div>
                </div>

                <label className="flex flex-col gap-1 text-left">
                  <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-wider text-[#5C1626]">
                    Dietary or Song Note
                  </span>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Jain vegetarian or favorite Sangeet track"
                    className="w-full rounded-lg border border-[#A9803F]/40 bg-[#FBF3EC] px-3.5 py-2 font-sans-montserrat text-xs text-[#5C1626] placeholder:text-[#5C1626]/40 focus:border-[#7A2E40] focus:outline-hidden focus:ring-1 focus:ring-[#7A2E40]"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 w-full inline-flex items-center justify-center rounded-full bg-[#7A2E40] text-white px-4 py-2.5 font-sans-montserrat text-xs font-semibold uppercase tracking-widest shadow-md transition-all hover:bg-[#5C1626] hover:scale-[1.02] active:scale-98"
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
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1D6D8] text-[#7A2E40] border border-[#7A2E40]/20 shadow-inner">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-script-vibes text-3xl text-[#7A2E40]">
                  Dhanyavaad, {rsvpName || "Guest"}
                </h3>
                <p className="font-sans-montserrat text-xs leading-relaxed text-[#5C1626]/85 px-3">
                  {attending === "yes"
                    ? "Your response has been recorded. We cannot wait to celebrate with you in Jaipur."
                    : "We are sorry you cannot join us in Jaipur, and will be thinking of you."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 font-sans-montserrat text-[11px] font-semibold uppercase tracking-widest text-[#7A2E40] underline underline-offset-4 hover:opacity-80"
                >
                  Edit Response
                </button>
              </motion.div>
            )}
          </section>

          {/* 11. CONTACT & CONCIERGE FOOTER */}
          <footer
            id="contact"
            className="gsap-reveal-section relative rounded-xl border border-[#A9803F]/35 bg-white/95 p-6 text-center flex flex-col items-center gap-3 shadow-sm backdrop-blur-xs"
          >
            <div className="w-14 h-px bg-[#A9803F]/30" />
            <span className="font-sans-montserrat text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A9803F]">
              Questions &amp; Royal Concierge
            </span>
            <a
              href="mailto:celebrate@anayadekabir2027.in"
              className="font-sans-montserrat text-xs text-[#7A2E40] underline underline-offset-4 hover:opacity-80"
            >
              celebrate@anayadekabir2027.in
            </a>
            <p className="font-sans-montserrat text-xs text-[#A9803F] tabular-nums hover:opacity-80">
              +91 141 221 1919
            </p>
            <p className="font-script-vibes text-4xl sm:text-5xl font-normal text-[#7A2E40] pt-2">
              {data.headline || "Anaya & Kabir"}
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#5C1626]/80 p-4 backdrop-blur-xs cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-sm w-full rounded-xl border border-[#A9803F]/40 bg-white p-4 flex flex-col gap-3 shadow-2xl cursor-default"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-script-vibes text-2xl text-[#7A2E40] truncate">
                    {lightboxImg.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLightboxImg(null)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FBF3EC] text-[#7A2E40] hover:bg-[#F1D6D8]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={lightboxImg.src}
                  alt={lightboxImg.caption}
                  className="w-full max-h-[60vh] object-cover rounded-lg border border-[#A9803F]/35"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RevealOverlay>
  );
}

export default LotusPalaceJaipurRomance;
