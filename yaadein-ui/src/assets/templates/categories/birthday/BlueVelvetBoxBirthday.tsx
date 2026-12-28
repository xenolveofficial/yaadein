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
  Cake,
} from "lucide-react";
import type { TemplateProps } from "../../core/types";
import { buildMapsLink } from "../../engine/LuxurySections";
import { RevealOverlay } from "../../engine/RevealOverlay";
import { resolveStory } from "../../core/story";
import { useScrollReveal } from "../../engine/useScrollReveal";

const DEFAULT_FRAME_BG =
  "/assets/templates/opening-videos/posters/blue-velvet-birthday-end.jpg";

const DEFAULT_ARCH_IMAGE =
  "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80";

const DEFAULT_STORY_IMAGES = [
  "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80",
];

export function BlueVelvetBoxBirthday({
  data,
  mode = "live",
  viewportMode,
  revealOverride,
  playReveal,
  onRsvpSubmit,
}: TemplateProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useScrollReveal(containerRef);

  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  // RSVP state
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpAttending, setRsvpAttending] = useState<"yes" | "no" | null>("yes");
  const [guestCount, setGuestCount] = useState(1);
  const [dietary, setDietary] = useState("");
  const [rsvpNote, setRsvpNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Replay key
  const [revealKey, setRevealKey] = useState(0);

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  const targetDate = useMemo(() => {
    if (data.primaryDateISO) {
      const parsed = new Date(data.primaryDateISO);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date("2027-12-04T19:00:00");
  }, [data.primaryDateISO]);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        setTimeLeft({ days: "00", hours: "00", minutes: "00", seconds: "00" });
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft({
        days: days.toString().padStart(2, "0"),
        hours: hours.toString().padStart(2, "0"),
        minutes: minutes.toString().padStart(2, "0"),
        seconds: seconds.toString().padStart(2, "0"),
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const story = resolveStory(data, "birthday-blue-velvet-box");
  const storyImages = DEFAULT_STORY_IMAGES;

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpAttending) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setRsvpSubmitted(true);
      if (onRsvpSubmit) {
        onRsvpSubmit({
          guestName: rsvpName || "Guest",
          attending: rsvpAttending === "no" ? "no" : "yes",
          guestCount: rsvpAttending === "yes" ? guestCount : 0,
          selectedEventIds: ["birthday-evening"],
          mealPreference: dietary || undefined,
          note: rsvpNote || undefined,
        });
      }
    }, 600);
  };

  const handleReplay = () => {
    setRevealKey((prev) => prev + 1);
  };

  return (
    <RevealOverlay
      key={revealKey}
      styleType={revealOverride ?? "video"}
      openingVideoId={data.openingVideo?.videoId || "blue-velvet-birthday"}
      headline={data.headline || "Alexander Vance"}
      eyebrow={data.eyebrow || "A CELEBRATION OF FOUR DECADES"}
      displayDate={data.displayDate || "SEPTEMBER 18, 2027"}
      displayTime={data.displayTime || "NEW YORK, USA"}
      autoSkipInEdit={(mode === "edit" || mode === "preview") && !playReveal}
    >
      <div
        ref={containerRef}
        className="relative w-full min-h-screen bg-[#0B1322] text-[#F0F6FC] font-sans-montserrat selection:bg-[#4B7CA8]/30 selection:text-[#FFFFFF] overflow-x-hidden"
      >
        {/* Floating Top Controls */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <button
            onClick={handleReplay}
            title="Replay opening reveal"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs tracking-wider uppercase font-sans-montserrat bg-[#132038]/90 hover:bg-[#132038] text-[#F0F6FC] border border-[#CFE4F7]/30 rounded-full shadow-lg backdrop-blur-md transition-all duration-300"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#CFE4F7]" />
            <span>Replay</span>
          </button>
          <a
            href="#rsvp"
            className="px-3.5 py-1.5 text-xs tracking-wider uppercase font-sans-montserrat bg-[#4B7CA8] hover:bg-[#6196C5] text-[#FFFFFF] border border-[#CFE4F7]/30 rounded-full shadow-lg transition-all duration-300 font-semibold"
          >
            RSVP
          </a>
        </div>

        {/* HERO SECTION */}
        <header className="relative min-h-[92vh] flex flex-col justify-between items-center text-center px-4 pt-16 pb-12 overflow-hidden gsap-reveal-section">
          {/* Blue Velvet & Ice Shimmer Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#132038] via-[#0B1322] to-[#060B14] pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#4B7CA8]/20 rounded-full blur-[140px] pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            {/* Ice Blue Velvet Cake Icon */}
            <div className="w-16 h-16 mb-4 rounded-full border border-[#CFE4F7]/40 flex items-center justify-center bg-[#132038]/80 shadow-lg backdrop-blur-md">
              <Cake className="w-7 h-7 text-[#CFE4F7]" />
            </div>

            {data.sacredVerse && (
              <p className="font-serif-cormorant text-lg text-[#CFE4F7] mb-3 tracking-wider">
                {data.sacredVerse}
              </p>
            )}

            <p className="text-[11px] md:text-xs tracking-[0.3em] uppercase text-[#CFE4F7]/80 font-sans-montserrat mb-3 font-semibold">
              {data.eyebrow || "A ROYAL BLUE VELVET CELEBRATION"}
            </p>

            {/* Birthday Person Headline */}
            <h1 className="font-script-vibes text-6xl md:text-8xl text-[#FFFFFF] leading-tight mb-4 drop-shadow-md">
              {data.headline}
            </h1>

            <p className="font-sans-montserrat text-sm md:text-base text-[#F0F6FC]/80 max-w-md mx-auto leading-relaxed mb-6 font-light">
              {data.subheadline || "invites you to celebrate a grand birthday gala in sapphire velvet, champagne & starlight"}
            </p>

            {/* Ice Blue Frame Badge */}
            <div className="inline-flex flex-col items-center px-8 py-3.5 border border-[#CFE4F7]/40 rounded-2xl bg-[#132038]/80 backdrop-blur-md shadow-md">
              <span className="text-xs uppercase tracking-[0.25em] text-[#CFE4F7] font-medium">
                {data.displayDate || "SATURDAY, 04 DECEMBER 2027"}
              </span>
              <span className="text-[11px] text-[#F0F6FC]/70 tracking-wider mt-0.5">
                {data.venue?.name || "The Grand Sapphire Ballroom"} · {data.displayTime || "7:00 PM"}
              </span>
            </div>
          </div>

          {/* Hero Portrait Card */}
          <div className="relative z-10 mt-8 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border-2 border-[#CFE4F7]/40 p-1.5 bg-gradient-to-b from-[#1C2E4E] to-[#0B1322]">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
              <img
                src={data.honorees?.photoUrl || DEFAULT_FRAME_BG}
                alt={data.headline}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1322]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-0 right-0 text-center text-white">
                <p className="font-script-vibes text-3xl drop-shadow-md text-[#FFFFFF]">
                  {data.headline}
                </p>
                <p className="text-[10px] tracking-[0.2em] uppercase font-sans-montserrat text-[#CFE4F7]">
                  {data.venue?.city || "London, UK"}
                </p>
              </div>
            </div>
          </div>

          {/* Scroll Bob Indicator */}
          <div className="relative z-10 mt-8 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#CFE4F7]/70 mb-1 font-sans-montserrat">
              Scroll To Unfold
            </span>
            <ChevronDown className="w-4 h-4 text-[#CFE4F7] animate-bounce" />
          </div>
        </header>

        {/* LIVE COUNTDOWN SECTION */}
        <section className="relative py-16 px-4 bg-[#132038]/60 border-y border-[#CFE4F7]/20 gsap-reveal-section">
          <div className="max-w-xl mx-auto text-center">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
              {story.chapters.countdownEyebrow || "COUNTING DOWN"}
            </p>
            <h2 className="font-script-vibes text-4xl md:text-5xl text-[#FFFFFF] mb-3">
              {story.chapters.countdownScript || "Until The Velvet Box Opens"}
            </h2>
            <p className="text-xs text-[#F0F6FC]/70 max-w-md mx-auto mb-8 font-light italic">
              "{story.chapters.countdownQuote || "Behind sapphire velvet and shimmering tassels, a night of wonder awaits."}"
            </p>

            <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
              {[
                { label: "Days", val: timeLeft.days },
                { label: "Hours", val: timeLeft.hours },
                { label: "Minutes", val: timeLeft.minutes },
                { label: "Seconds", val: timeLeft.seconds },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center p-3 rounded-2xl bg-[#0B1322] border border-[#CFE4F7]/25 shadow-md gsap-stagger-item"
                >
                  <span className="font-sans-montserrat text-2xl md:text-3xl font-light text-[#FFFFFF]">
                    {item.val}
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-[#CFE4F7] mt-1 font-medium">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OUR STORY / HIGHLIGHTS */}
        <section className="relative py-20 px-4 max-w-4xl mx-auto gsap-reveal-section">
          <div className="text-center mb-14">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
              CELEBRATION CHAPTERS
            </p>
            <h2 className="font-script-vibes text-5xl md:text-6xl text-[#FFFFFF] mb-4">
              The Celebration
            </h2>
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#CFE4F7] to-transparent mx-auto" />
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Story Image in Arched Frame */}
            <div className="relative rounded-t-full rounded-b-3xl overflow-hidden border-2 border-[#CFE4F7]/40 shadow-2xl aspect-[3/4] max-w-sm mx-auto">
              <img
                src={storyImages[0] || DEFAULT_ARCH_IMAGE}
                alt="Celebration Story"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1322]/80 via-transparent to-transparent" />
            </div>

            {/* Story Lettering */}
            <div className="space-y-6 text-center md:text-left px-2">
              <span className="text-xs uppercase tracking-[0.25em] text-[#CFE4F7] font-semibold">
                ELEGANCE & SPLENDOR
              </span>
              <h3 className="font-script-vibes text-3xl md:text-4xl text-[#FFFFFF]">
                A Royal Milestone
              </h3>
              <p className="text-sm md:text-base text-[#F0F6FC]/80 leading-relaxed font-light">
                {story.chapters.venueBlurb ||
                  "Join us for an enchanting evening of grand celebrations, live music, and handcrafted cocktails in an illuminated sapphire ballroom. We cannot wait to share laughter, memories, and midnight cake with our closest circle."}
              </p>
              <div className="p-4 rounded-2xl bg-[#132038] border border-[#CFE4F7]/30 shadow-md inline-block">
                <p className="text-xs text-[#CFE4F7] italic font-serif-cormorant">
                  "Celebrating the gift of life and the joy of true friendships."
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PHOTO GALLERY */}
        <section className="relative py-16 px-4 bg-[#132038]/40 border-y border-[#CFE4F7]/20 gsap-reveal-section">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
                CAPTURED MOMENTS
              </p>
              <h2 className="font-script-vibes text-5xl text-[#FFFFFF] mb-3">
                {story.chapters.galleryScript || "Memories & Milestones"}
              </h2>
              <p className="text-xs text-[#F0F6FC]/70 italic">
                {story.chapters.galleryQuote || "Sapphire light, champagne, and stolen moments"}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {storyImages.slice(0, 4).map((imgUrl: string, i: number) => (
                <div
                  key={i}
                  onClick={() => setSelectedPhoto(imgUrl)}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#CFE4F7]/30 shadow-lg cursor-pointer gsap-stagger-item"
                >
                  <img
                    src={imgUrl}
                    alt={`Gallery ${i + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#0B1322]/0 group-hover:bg-[#0B1322]/40 transition-colors flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-[#CFE4F7] opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LIGHTBOX MODAL */}
        <AnimatePresence>
          {selectedPhoto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPhoto(null)}
              className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="relative max-w-2xl max-h-[85vh] rounded-3xl overflow-hidden border-2 border-[#CFE4F7]/50 bg-black"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={selectedPhoto}
                  alt="Enlarged gallery photo"
                  className="w-full h-full object-contain"
                />
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TIMELINE / SCHEDULE */}
        <section className="relative py-20 px-4 max-w-3xl mx-auto gsap-reveal-section">
          <div className="text-center mb-14">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
              EVENING PROGRAMME
            </p>
            <h2 className="font-script-vibes text-5xl md:text-6xl text-[#FFFFFF] mb-3">
              {story.chapters.scheduleScript || "Schedule of Celebrations"}
            </h2>
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#CFE4F7] to-transparent mx-auto" />
          </div>

          <div className="space-y-6">
            {story.scheduleDays.map((dayGroup, dIdx) => (
              <div key={dIdx} className="space-y-4">
                <div className="text-center py-2">
                  <span className="px-4 py-1.5 rounded-full bg-[#132038] border border-[#CFE4F7]/40 text-xs uppercase tracking-widest text-[#CFE4F7] font-semibold">
                    {dayGroup.day}
                  </span>
                </div>
                <div className="relative pl-6 border-l-2 border-[#CFE4F7]/30 space-y-6">
                  {dayGroup.events.map((event, eIdx) => (
                    <div
                      key={eIdx}
                      className="relative p-5 rounded-2xl bg-[#132038]/70 border border-[#CFE4F7]/20 shadow-md gsap-stagger-item"
                    >
                      {/* Timeline dot */}
                      <div className="absolute -left-[31px] top-6 w-3.5 h-3.5 rounded-full bg-[#CFE4F7] border-2 border-[#0B1322]" />
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                        <h4 className="font-sans-montserrat text-base font-semibold text-[#FFFFFF]">
                          {event.title}
                        </h4>
                        <span className="text-xs uppercase tracking-widest text-[#CFE4F7] font-medium mt-1 sm:mt-0">
                          {event.time}
                        </span>
                      </div>
                      {event.description && (
                        <p className="text-xs text-[#F0F6FC]/70 leading-relaxed font-light">
                          {event.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* DRESS CODE */}
        <section className="relative py-16 px-4 bg-[#132038]/60 border-y border-[#CFE4F7]/20 gsap-reveal-section">
          <div className="max-w-xl mx-auto text-center">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
              ATTIRE & PALETTE
            </p>
            <h2 className="font-script-vibes text-4xl md:text-5xl text-[#FFFFFF] mb-3">
              {story.chapters.dressScript || data.dressCode?.title || "Sapphire Velvet Black Tie"}
            </h2>
            <p className="text-xs text-[#F0F6FC]/80 max-w-md mx-auto mb-6 font-light">
              {data.dressCode?.note ||
                "Evening gowns and tailored tuxedos in sapphire blue, midnight navy, ice blue, and crystal white."}
            </p>

            {/* Swatches */}
            <div className="flex items-center justify-center gap-3">
              {(data.dressCode?.swatches || [
                "#0B1322",
                "#4B7CA8",
                "#CFE4F7",
                "#FFFFFF",
              ]).map((color, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div
                    className="w-9 h-9 rounded-full shadow-md border-2 border-[#CFE4F7]/50"
                    style={{ backgroundColor: color }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* VENUE & LOCATION */}
        <section className="relative py-20 px-4 max-w-3xl mx-auto text-center gsap-reveal-section">
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
            THE BALLROOM
          </p>
          <h2 className="font-script-vibes text-5xl text-[#FFFFFF] mb-4">
            {story.chapters.whereScript || "The Venue"}
          </h2>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#CFE4F7] to-transparent mx-auto mb-8" />

          <div className="p-8 rounded-3xl bg-[#132038]/80 border border-[#CFE4F7]/30 shadow-2xl max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#1C2E4E] border border-[#CFE4F7]/40 flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-5 h-5 text-[#CFE4F7]" />
            </div>
            <h3 className="font-sans-montserrat text-xl font-semibold text-[#FFFFFF] mb-2">
              {data.venue?.name || "The Grand Sapphire Ballroom"}
            </h3>
            <p className="text-xs text-[#F0F6FC]/70 leading-relaxed mb-6 font-light">
              {data.venue?.addressLine1 || "Park Lane, Mayfair"}
              <br />
              {data.venue?.city || "London, UK"}
            </p>
            <a
              href={buildMapsLink(data.venue?.mapQueryOrUrl || "Park Lane Mayfair London UK")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4B7CA8] hover:bg-[#6196C5] text-[#FFFFFF] text-xs font-semibold uppercase tracking-wider transition-all shadow-lg"
            >
              <span>Get Directions</span>
            </a>
          </div>
        </section>

        {/* ACCOMMODATIONS */}
        {story.hotels.length > 0 && (
          <section className="relative py-20 px-4 bg-[#132038]/40 border-y border-[#CFE4F7]/20 gsap-reveal-section">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-14">
                <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
                  STAY IN COMFORT
                </p>
                <h2 className="font-script-vibes text-5xl text-[#FFFFFF] mb-3">
                  {story.chapters.stayScript || "Accommodations"}
                </h2>
                <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#CFE4F7] to-transparent mx-auto" />
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {story.hotels.map((hotel, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-3xl bg-[#132038]/70 border border-[#CFE4F7]/20 shadow-lg flex flex-col justify-between gsap-stagger-item"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[#CFE4F7] mb-3">
                        <Hotel className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest font-bold">
                          {hotel.tag || "Recommended"}
                        </span>
                      </div>
                      <h4 className="font-sans-montserrat text-base font-semibold text-[#FFFFFF] mb-2">
                        {hotel.name}
                      </h4>
                      <p className="text-xs text-[#F0F6FC]/70 leading-relaxed mb-4 font-light">
                        {hotel.description}
                      </p>
                    </div>
                    {hotel.bookingNote && (
                      <div className="pt-3 border-t border-[#CFE4F7]/15">
                        <p className="text-[11px] text-[#CFE4F7] font-medium">
                          {hotel.bookingNote}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQS ACCORDION */}
        {story.faqs.length > 0 && (
          <section className="relative py-20 px-4 max-w-3xl mx-auto gsap-reveal-section">
            <div className="text-center mb-14">
              <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
                QUESTIONS & DETAILS
              </p>
              <h2 className="font-script-vibes text-5xl text-[#FFFFFF] mb-3">
                {story.chapters.faqScript || "Frequently Asked"}
              </h2>
              <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#CFE4F7] to-transparent mx-auto" />
            </div>

            <div className="space-y-4">
              {story.faqs.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#132038]/70 border border-[#CFE4F7]/20 shadow-md overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 font-sans-montserrat text-sm font-semibold text-[#FFFFFF]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#CFE4F7] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-xs text-[#F0F6FC]/70 leading-relaxed border-t border-[#CFE4F7]/15 font-light">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* INTERACTIVE RSVP SECTION */}
        <section
          id="rsvp"
          className="relative py-20 px-4 bg-[#132038]/60 border-t border-[#CFE4F7]/20 gsap-reveal-section"
        >
          <div className="max-w-xl mx-auto text-center">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#CFE4F7] font-semibold mb-2">
              YOUR PRESENCE
            </p>
            <h2 className="font-script-vibes text-5xl md:text-6xl text-[#FFFFFF] mb-3">
              R.S.V.P.
            </h2>
            <p className="text-xs text-[#F0F6FC]/70 mb-8 font-light">
              {data.rsvp?.deadlineText || "Please reply by November 15th, 2027"}
            </p>

            <div className="p-8 rounded-3xl bg-[#0B1322] border border-[#CFE4F7]/30 shadow-2xl text-left">
              {rsvpSubmitted ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#CFE4F7]/15 text-[#CFE4F7] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-script-vibes text-4xl text-[#FFFFFF]">
                    Thank You
                  </h3>
                  <p className="text-xs text-[#F0F6FC]/80 leading-relaxed">
                    Your response has been received. We look forward to celebrating this sapphire birthday gala with you!
                  </p>
                  <button
                    onClick={() => setRsvpSubmitted(false)}
                    className="text-xs uppercase tracking-wider text-[#CFE4F7] underline font-semibold"
                  >
                    Edit Response
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#CFE4F7] font-semibold mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="e.g. Julian Brooks"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#142035] border border-[#CFE4F7]/20 text-xs text-[#FFFFFF] placeholder-[#CFE4F7]/40 focus:outline-none focus:border-[#CFE4F7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#CFE4F7] font-semibold mb-2">
                      Will you attend?
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRsvpAttending("yes")}
                        className={`py-3 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-all ${
                          rsvpAttending === "yes"
                            ? "bg-[#4B7CA8] text-[#FFFFFF] border-[#CFE4F7] font-bold"
                            : "bg-[#132038] text-[#F0F6FC] border-[#CFE4F7]/20 hover:border-[#CFE4F7]/50"
                        }`}
                      >
                        Joyfully Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpAttending("no")}
                        className={`py-3 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-all ${
                          rsvpAttending === "no"
                            ? "bg-[#1C2E4E] text-[#FFFFFF] border-[#CFE4F7]"
                            : "bg-[#132038] text-[#F0F6FC] border-[#CFE4F7]/20 hover:border-[#CFE4F7]/50"
                        }`}
                      >
                        Regretfully Decline
                      </button>
                    </div>
                  </div>

                  {rsvpAttending === "yes" && (
                    <>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#CFE4F7] font-semibold mb-1">
                          Number of Guests
                        </label>
                        <select
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="w-full px-4 py-2.5 rounded-xl bg-[#132038] border border-[#CFE4F7]/20 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#CFE4F7]"
                        >
                          <option value={1}>1 Guest</option>
                          <option value={2}>2 Guests</option>
                          <option value={3}>3 Guests</option>
                          <option value={4}>4 Guests</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#CFE4F7] font-semibold mb-1">
                          Dietary Preferences
                        </label>
                        <input
                          type="text"
                          value={dietary}
                          onChange={(e) => setDietary(e.target.value)}
                          placeholder="e.g. Vegetarian, Halal, Nut Allergy"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#132038] border border-[#CFE4F7]/20 text-xs text-[#FFFFFF] placeholder-[#CFE4F7]/40 focus:outline-none focus:border-[#CFE4F7]"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#CFE4F7] font-semibold mb-1">
                      Warm Wishes or Note
                    </label>
                    <textarea
                      rows={3}
                      value={rsvpNote}
                      onChange={(e) => setRsvpNote(e.target.value)}
                      placeholder="Leave a birthday wish..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#132038] border border-[#CFE4F7]/20 text-xs text-[#FFFFFF] placeholder-[#CFE4F7]/40 focus:outline-none focus:border-[#CFE4F7]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-[#4B7CA8] hover:bg-[#6196C5] text-[#FFFFFF] text-xs font-semibold uppercase tracking-widest shadow-lg transition-all border border-[#CFE4F7]/40 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <span>Submitting...</span>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 text-[#CFE4F7]" />
                        <span>Confirm Attendance</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="relative py-14 px-4 text-center bg-[#0B1322] border-t border-[#CFE4F7]/15">
          <p className="font-script-vibes text-4xl text-[#FFFFFF] mb-2">
            {story.chapters.closingScript || data.headline}
          </p>
          <p className="text-xs text-[#CFE4F7]/80 font-light max-w-sm mx-auto mb-4">
            {story.chapters.closingNote || "With love and gratitude. We cannot wait to celebrate together."}
          </p>
          <div className="w-10 h-0.5 bg-[#CFE4F7]/30 mx-auto mb-6" />
          <p className="text-[10px] uppercase tracking-widest text-[#CFE4F7]/50">
            Blue Velvet Box Birthday Edition · Yaadein
          </p>
        </footer>
      </div>
    </RevealOverlay>
  );
}

export default BlueVelvetBoxBirthday;
