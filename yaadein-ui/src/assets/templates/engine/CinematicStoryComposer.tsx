"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ExternalLink,
  Gift,
  Hotel,
  MapPin,
  Music,
  Pause,
  Volume2,
  X,
} from "lucide-react";
import type { InviteData, RevealStyle, StoryHotel } from "../core/types";
import { resolveStory } from "../core/story";
import { formatString, getStrings } from "../core/strings";
import { CountdownTimer } from "./CountdownTimer";
import { ShareInviteButton } from "./ShareInviteButton";
import { WhatsAppRsvp } from "./WhatsAppRsvp";
import { YaadeinGalleryBridge } from "./YaadeinGalleryBridge";
import { buildMapsLink } from "./LuxurySections";
import { BotanicalSprigSvg } from "./Motifs";
import { RevealOverlay } from "./RevealOverlay";

export interface CinematicStorySpec {
  id: string;
  accentColor: string;
  inkColor: string;
  mutedColor: string;
  deskColor?: string;
  /** Optional 5-6s one-shot reveal video (MP4/WebM) */
  revealVideoUrl?: string;
  /** Optional 5-6s looping hero video (MP4/WebM) */
  heroVideoUrl?: string;
  /** Optional 5-6s looping animated watercolor backdrop video */
  backgroundVideoUrl?: string;
  /** Cover reveal style: poster fade or 3D swinging French balcony doors */
  revealVariant?: "poster" | "balcony-doors";
  /** Subtle Ken Burns slow camera zoom on hero photo for video-like motion */
  heroKenBurns?: boolean;
  /** Door frame color for balcony-doors reveal */
  doorColor?: string;
  /** High-res poster/fallback image for the hero terrace */
  heroImageUrl: string;
  /** High-res poster/fallback watercolor wash background */
  backgroundImageUrl?: string;
  /** Editorial illustration/photo for the Venue chapter */
  venueImageUrl: string;
  /** Editorial dress-code photo */
  dressCodeImageUrl: string;
  /** Fanned Polaroid gallery images */
  galleryImages: string[];
}

export function CinematicStoryComposer({
  data,
  spec,
  mode = "live",
  viewportMode,
  revealOverride,
  playReveal = false,
}: {
  data: InviteData;
  spec: CinematicStorySpec;
  mode?: "live" | "preview" | "edit";
  viewportMode?: "mobile" | "desktop";
  revealOverride?: RevealStyle;
  playReveal?: boolean;
}) {
  const useOverrideReveal = Boolean(revealOverride && revealOverride !== "none");
  const skipCover =
    mode === "edit" ||
    (mode === "preview" && !playReveal) ||
    revealOverride === "none" ||
    useOverrideReveal;
  const [opened, setOpened] = useState(skipCover);
  const [playingRevealVideo, setPlayingRevealVideo] = useState(false);
  const revealVideoRef = useRef<HTMLVideoElement | null>(null);

  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [activePolaroid, setActivePolaroid] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showDirectGift, setShowDirectGift] = useState(false);
  const [activeHotel, setActiveHotel] = useState<StoryHotel | null>(null);

  const ui = getStrings(data.language);
  const story = resolveStory(data, spec.id);
  const isForcedMobile = viewportMode === "mobile";
  const ContentTag = viewportMode ? "article" : "main";

  const handleTapToOpen = () => {
    if (spec.revealVideoUrl && revealVideoRef.current) {
      setPlayingRevealVideo(true);
      revealVideoRef.current.play().catch(() => setOpened(true));
    } else {
      setOpened(true);
    }
    if (data.audio.enabled && data.audio.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(data.audio.audioUrl);
        audioRef.current.loop = true;
      }
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const toggleMusic = () => {
    if (!data.audio.audioUrl) {
      setMusicPlaying((p) => !p);
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio(data.audio.audioUrl);
      audioRef.current.loop = true;
    }
    if (musicPlaying) {
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const activeDay = story.scheduleDays[activeDayIdx] ?? story.scheduleDays[0];
  const polaroidRotations = useMemo(() => [-8, 5, -3, 7, -6, 4], []);

  const storyBody = (
    <div
      className="cinematic-paper-desk relative min-h-screen w-full overflow-x-hidden font-sans-jakarta"
      style={{ color: spec.inkColor }}
    >
      {/* Mirrored Desktop Hanging Watercolor Florals (hidden on mobile / 390px preview) */}
      {!isForcedMobile && (
        <>
          <BotanicalSprigSvg
            color={spec.accentColor}
            className="pointer-events-none fixed top-0 left-0 hidden h-56 w-56 opacity-45 lg:block"
          />
          <BotanicalSprigSvg
            color={spec.accentColor}
            flip
            className="pointer-events-none fixed top-0 right-0 hidden h-56 w-56 rotate-180 opacity-45 lg:block"
          />
        </>
      )}

      {/* Centered 390px Editorial Story Column */}
      <ContentTag
        className={`relative mx-auto min-h-screen w-full bg-white shadow-2xl ${
          isForcedMobile ? "" : "sm:max-w-[390px] sm:my-6 sm:rounded-[28px] sm:overflow-hidden"
        }`}
      >
        {/* Cover Reveal Overlay */}
        <AnimatePresence>
          {!opened && spec.revealVariant === "balcony-doors" && (
            <motion.div
              key="balcony-doors-cover"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { delay: 0.9, duration: 0.45 } }}
              className="fixed inset-0 z-50 flex overflow-hidden"
              style={{ perspective: "1200px" }}
            >
              {/* Left French Balcony Door */}
              <motion.div
                exit={{ rotateY: -92 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-full w-1/2 origin-left flex-col justify-between border-r-2 p-3 shadow-2xl"
                style={{
                  backgroundColor: spec.doorColor ?? "#1352A2",
                  borderColor: "#0B356D",
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="grid flex-1 grid-rows-3 gap-2 rounded-sm border-2 border-white/15 bg-gradient-to-br from-[#8FC5EC]/85 via-[#4E92CC]/75 to-[#1E63B3]/80 p-2">
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/15 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                </div>
                <div className="mt-3 h-28 rounded-sm border-2 border-[#0D3E7D] bg-[#0F4790]/90 shadow-inner" />
                <span className="absolute top-1/2 right-2.5 h-10 w-1.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F5DC99] to-[#B0832C] shadow-md" />
              </motion.div>

              {/* Right French Balcony Door */}
              <motion.div
                exit={{ rotateY: 92 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-full w-1/2 origin-right flex-col justify-between border-l-2 p-3 shadow-2xl"
                style={{
                  backgroundColor: spec.doorColor ?? "#1352A2",
                  borderColor: "#0B356D",
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="grid flex-1 grid-rows-3 gap-2 rounded-sm border-2 border-white/15 bg-gradient-to-bl from-[#8FC5EC]/85 via-[#4E92CC]/75 to-[#1E63B3]/80 p-2">
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/15 backdrop-blur-[2px]" />
                  <div className="rounded-xs border border-white/30 bg-white/10 backdrop-blur-[2px]" />
                </div>
                <div className="mt-3 h-28 rounded-sm border-2 border-[#0D3E7D] bg-[#0F4790]/90 shadow-inner" />
                <span className="absolute top-1/2 left-2.5 h-10 w-1.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#F5DC99] to-[#B0832C] shadow-md" />
              </motion.div>

              {/* Centered Invitation Medallion */}
              <motion.div
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white"
              >
                <div className="pointer-events-auto rounded-2xl border border-white/40 bg-[#0D325D]/65 px-7 py-6 shadow-2xl backdrop-blur-md">
                  <p className="font-sans-montserrat text-[10px] tracking-[0.3em] uppercase opacity-90">
                    {ui.youAreInvited}
                  </p>
                  <h2 className="font-script-italianno mt-1 text-5xl drop-shadow-md">
                    {data.headline}
                  </h2>
                  <button
                    type="button"
                    onClick={handleTapToOpen}
                    className="mt-5 cursor-pointer rounded-full border border-white/80 bg-white px-7 py-2.5 text-xs font-semibold tracking-[0.22em] text-[#134684] uppercase shadow-xl transition-transform hover:scale-105"
                  >
                    {ui.tapToOpen}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {!opened && spec.revealVariant !== "balcony-doors" && (
            <motion.div
              key="cinematic-cover"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.7 } }}
              className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#dce8f2]"
            >
              {spec.revealVideoUrl ? (
                <video
                  ref={revealVideoRef}
                  src={spec.revealVideoUrl}
                  poster={spec.heroImageUrl}
                  playsInline
                  muted
                  onEnded={() => setOpened(true)}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity ${
                    playingRevealVideo ? "opacity-100" : "opacity-90"
                  }`}
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={spec.heroImageUrl}
                  alt={data.headline}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-[#18293a]/40 backdrop-blur-[1px]" />

              <div className="relative z-10 flex flex-col items-center px-6 text-center text-white">
                <p className="font-sans-montserrat text-[10px] tracking-[0.3em] uppercase opacity-90">
                  {ui.youAreInvited}
                </p>
                <h2 className="font-script-italianno mt-1 text-5xl drop-shadow-md">
                  {data.headline}
                </h2>
                <button
                  type="button"
                  onClick={handleTapToOpen}
                  className="mt-7 cursor-pointer rounded-full border border-white/80 bg-white/95 px-7 py-2.5 text-xs font-semibold tracking-[0.22em] text-[#1E3247] uppercase shadow-xl transition-transform hover:scale-105"
                >
                  {ui.tapToOpen}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CHAPTER 0: Coastal Hero */}
        <section className="relative flex h-[680px] w-full flex-col items-center justify-between overflow-hidden px-6 py-16 text-center text-white">
          {spec.heroVideoUrl ? (
            <video
              src={spec.heroVideoUrl}
              poster={spec.heroImageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : spec.heroKenBurns ? (
            <motion.img
              src={spec.heroImageUrl}
              alt={data.headline}
              initial={{ scale: 1 }}
              animate={{ scale: 1.07 }}
              transition={{ duration: 12, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={spec.heroImageUrl}
              alt={data.headline}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#10263a]/45 via-[#10263a]/28 to-[#10263a]/55" />

          <div className="relative z-10 pt-8">
            <p className="font-sans-montserrat text-[10px] font-medium tracking-[0.32em] uppercase drop-shadow-sm opacity-95">
              {data.eyebrow}
            </p>
          </div>

          {spec.revealVariant === "balcony-doors" ? (
            <div className="relative z-10 flex flex-col items-center gap-2 pb-1">
              <h1 className="font-serif-playfair text-4xl font-medium tracking-wide drop-shadow-lg">
                {data.headline}
              </h1>
              <div className="flex items-center gap-2 opacity-85" aria-hidden="true">
                <span className="h-px w-8 bg-white/70" />
                <span className="text-[10px]">◆</span>
                <span className="h-px w-8 bg-white/70" />
              </div>
              <p className="font-sans-montserrat text-[11px] font-semibold tracking-[0.28em] uppercase drop-shadow-sm">
                {data.displayDate}
              </p>
              <div className="mt-2 flex flex-col items-center gap-1 opacity-85">
                <span className="font-sans-montserrat text-[9px] tracking-[0.26em] uppercase">
                  {ui.scrollCue}
                </span>
                <ChevronDown className="h-4 w-4 animate-bounce" />
              </div>
            </div>
          ) : (
            <>
              <div className="relative z-10">
                <h1 className="font-serif-playfair text-4xl font-medium tracking-wide drop-shadow-md">
                  {data.headline}
                </h1>
                <p className="font-sans-montserrat mt-3 text-[11px] font-semibold tracking-[0.28em] uppercase opacity-95">
                  {data.displayDate}
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-1.5 pb-2">
                <span className="font-sans-montserrat text-[9px] tracking-[0.26em] uppercase opacity-85">
                  {ui.scrollCue}
                </span>
                <ChevronDown className="h-4 w-4 animate-bounce opacity-85" />
              </div>
            </>
          )}
        </section>

        {/* Scrolling Body Over Animated Watercolor Wash */}
        <div
          className="azure-wash-animated relative w-full overflow-hidden bg-cover bg-center"
          style={
            spec.backgroundImageUrl
              ? { backgroundImage: `url(${spec.backgroundImageUrl})` }
              : undefined
          }
        >
          {spec.backgroundVideoUrl && (
            <video
              src={spec.backgroundVideoUrl}
              poster={spec.backgroundImageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
          )}

          <div className="relative z-10 space-y-16 px-6 py-16 text-center">
            {/* Countdown */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {story.chapters.countdownEyebrow}
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none" style={{ color: spec.inkColor }}>
                {story.chapters.countdownScript}
              </h2>
              <p className="mx-auto mt-2 mb-6 max-w-xs text-xs italic" style={{ color: spec.mutedColor }}>
                {story.chapters.countdownQuote}
              </p>
              <CountdownTimer
                targetIso={data.primaryDateISO}
                variant="editorial-hairline"
                accentColor={spec.accentColor}
                textColor={spec.inkColor}
              />
            </section>

            {/* Chapter I — Where */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {ui.chapterWhere}
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {story.chapters.whereScript}
              </h2>

              <div className="mx-auto my-5 overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.venueImageUrl}
                  alt={data.venue.name}
                  className="aspect-[4/3] w-full rounded-xl object-contain mix-blend-multiply"
                />
              </div>

              <h3 className="font-serif-playfair text-2xl italic">{data.venue.name}</h3>
              <p className="mt-1 text-xs" style={{ color: spec.mutedColor }}>
                {data.venue.addressLine1}
                {data.venue.addressLine2 ? `, ${data.venue.addressLine2}` : ""}
              </p>
              <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                {story.chapters.venueBlurb}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={buildMapsLink(data.venue.mapQueryOrUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[11px] font-semibold tracking-wider text-white uppercase shadow-sm transition-transform hover:scale-105"
                  style={{ backgroundColor: spec.accentColor }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {ui.getDirections}
                </a>
                <a
                  href={buildMapsLink(data.venue.mapQueryOrUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border bg-white/80 px-4 py-2 text-[11px] font-semibold tracking-wider uppercase"
                  style={{ borderColor: `${spec.accentColor}60`, color: spec.accentColor }}
                >
                  <ExternalLink className="h-3 w-3" />
                  {ui.openMaps}
                </a>
              </div>
            </section>

            {/* Chapter II — Fanned Polaroid Gallery */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {ui.chapterUs}
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {story.chapters.galleryScript}
              </h2>
              <p className="mt-1 mb-6 text-xs italic" style={{ color: spec.mutedColor }}>
                {story.chapters.galleryQuote}
              </p>

              <div className="relative mx-auto flex h-72 w-full max-w-[300px] items-center justify-center">
                {spec.galleryImages.slice(0, 6).map((url, idx) => {
                  const isActive = idx === activePolaroid;
                  const rot = isActive ? 0 : polaroidRotations[idx % polaroidRotations.length];
                  return (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setActivePolaroid(idx)}
                      aria-label={formatString(ui.viewMoment, { n: idx + 1 })}
                      className="absolute cursor-pointer rounded-sm border border-black/5 bg-white p-2 pb-6 shadow-xl transition-all duration-300"
                      style={{
                        transform: `rotate(${rot}deg) scale(${isActive ? 1.04 : 0.92})`,
                        zIndex: isActive ? 20 : 10 - idx,
                        opacity: isActive ? 1 : 0.85,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={formatString(ui.memoryAlt, { n: idx + 1 })}
                        className="h-48 w-44 object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[10px] tracking-widest uppercase opacity-65">
                {formatString(ui.tapToCycle, {
                  current: activePolaroid + 1,
                  total: Math.min(spec.galleryImages.length, 6),
                })}
              </p>
            </section>

            {/* Chapter III — Day-Tabbed Weekend Schedule */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {ui.chapterSchedule}
              </p>
              <h2 className="font-script-petit mt-1 text-2xl leading-snug">
                {story.chapters.scheduleScript}
              </h2>

              <div className="mt-5 inline-flex rounded-full border border-white/80 bg-white/70 p-1 shadow-xs">
                {story.scheduleDays.map((d, idx) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setActiveDayIdx(idx)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-semibold transition-all ${
                      idx === activeDayIdx ? "text-white shadow-sm" : "text-[#425569]"
                    }`}
                    style={
                      idx === activeDayIdx ? { backgroundColor: spec.accentColor } : undefined
                    }
                  >
                    {d.day}
                  </button>
                ))}
              </div>

              {activeDay && (
                <div className="mt-4 space-y-3 text-left">
                  {activeDay.events.map((ev) => (
                    <div
                      key={ev.title}
                      className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-xs backdrop-blur-xs"
                    >
                      <span
                        className="text-[11px] font-bold tracking-widest uppercase"
                        style={{ color: spec.accentColor }}
                      >
                        {ev.time}
                      </span>
                      <h4 className="font-serif-playfair mt-1 text-xl">{ev.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                        {ev.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Chapter IV — Dress Code */}
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {ui.chapterDress}
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {story.chapters.dressScript}
              </h2>
              <p className="mt-1 text-xs italic" style={{ color: spec.mutedColor }}>
                {story.chapters.dressSubtitle}
              </p>

              <div className="mx-auto my-5 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spec.dressCodeImageUrl}
                  alt={ui.chapterDress}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl border border-white/80 bg-white/80 p-3.5">
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: spec.accentColor }}
                  >
                    {ui.women}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed" style={{ color: spec.mutedColor }}>
                    {story.womenAttire}
                  </p>
                </div>
                <div className="rounded-xl border border-white/80 bg-white/80 p-3.5">
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: spec.accentColor }}
                  >
                    {ui.men}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed" style={{ color: spec.mutedColor }}>
                    {story.menAttire}
                  </p>
                </div>
              </div>

              {data.dressCode && (
                <div className="mt-4">
                  <p className="text-[10px] tracking-[0.2em] uppercase opacity-75">
                    {ui.suggestedColors}
                  </p>
                  <div className="mt-2.5 flex justify-center gap-3">
                    {data.dressCode.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-7 w-7 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Chapter V — Accommodations */}
              {story.hotels.length > 0 && (
            <section>
              <p
                className="font-sans-montserrat text-[10px] font-semibold tracking-[0.28em] uppercase"
                style={{ color: spec.accentColor }}
                >
                {ui.chapterStay}
              </p>
              <h2 className="font-script-italianno mt-1 text-5xl leading-none">
                {story.chapters.stayScript}
              </h2>

              <div className="mt-6 space-y-4">
                {story.hotels.map((hotel) => (
                  <div
                    key={hotel.name}
                    className="overflow-hidden rounded-2xl border border-white bg-white text-left shadow-sm"
                  >
                                        <div
                      className="flex h-20 w-full items-center justify-center"
                      style={{ backgroundColor: `${spec.accentColor}14` }}
                    >
                      <Hotel className="h-7 w-7" style={{ color: spec.accentColor }} aria-hidden="true" />
                    </div>
                    <div className="p-4">
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.18em] uppercase"
                        style={{ color: spec.accentColor }}
                      >
                        <Hotel className="h-3 w-3" /> {hotel.tag}
                      </span>
                      <h4 className="font-serif-playfair mt-1 text-xl">{hotel.name}</h4>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                        {hotel.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveHotel(hotel)}
                        className="mt-3 cursor-pointer text-[11px] font-semibold underline underline-offset-4"
                        style={{ color: spec.accentColor }}
                      >
                        {ui.viewDetails}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            )}

            {/* Gift Registry */}
            {(story.giftNote || story.directGiftDetails) && (
            <section className="rounded-2xl border border-white bg-white/85 p-6 shadow-xs">
              <Gift className="mx-auto h-6 w-6" style={{ color: spec.accentColor }} />
              <p
                className="font-sans-montserrat mt-2 text-[10px] font-semibold tracking-[0.26em] uppercase"
                style={{ color: spec.accentColor }}
              >
                {ui.withGratitude}
              </p>
              <h2 className="font-script-italianno mt-1 text-4xl">
                {story.chapters.giftScript}
              </h2>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                {story.giftNote}
              </p>
              {story.directGiftDetails && (
              <button
                type="button"
                onClick={() => setShowDirectGift((s) => !s)}
                className="mt-4 cursor-pointer rounded-full border px-4 py-1.5 text-[11px] font-semibold"
                style={{ borderColor: `${spec.accentColor}65`, color: spec.accentColor }}
              >
                {showDirectGift ? ui.hideContribution : ui.contributeDirectly}
              </button>
              )}
              {showDirectGift && (
                <p
                  className="mt-3 rounded-xl bg-[#F4F8FC] p-3 text-xs font-medium"
                  style={{ color: spec.inkColor }}
                >
                  {story.directGiftDetails}
                </p>
              )}
            </section>
            )}

            {/* FAQ Accordion */}
            {story.faqs.length > 0 && (
            <section className="text-left">
              <div className="mb-4 text-center">
                <p
                  className="font-sans-montserrat text-[10px] font-semibold tracking-[0.26em] uppercase"
                  style={{ color: spec.accentColor }}
                >
                  {ui.goodToKnow}
                </p>
                <h2 className="font-script-italianno mt-1 text-4xl">
                  {story.chapters.faqScript}
                </h2>
              </div>
              <div className="space-y-2.5">
                {story.faqs.map((faq, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.question}
                      className="overflow-hidden rounded-xl border border-white bg-white/85"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-semibold"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            open ? "rotate-180" : ""
                          }`}
                          style={{ color: spec.accentColor }}
                        />
                      </button>
                      {open && (
                        <p className="border-t border-black/5 px-4 py-3 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
            )}

            {/* Closing Note */}
            <section>
              <h2 className="font-script-italianno text-5xl">{story.chapters.closingScript}</h2>
              <p className="mx-auto mt-2 max-w-xs text-xs italic" style={{ color: spec.mutedColor }}>
                {story.chapters.closingNote}
              </p>
              <div className="mt-4">
                <ShareInviteButton
                  title={data.headline}
                  text={data.subheadline}
                  accentColor={spec.accentColor}
                  textColor={spec.inkColor}
                />
              </div>
            </section>

            {/* RSVP via WhatsApp */}
            <WhatsAppRsvp
              data={data}
              accentColor={spec.accentColor}
              surfaceColor="#FFFFFF"
              textColor={spec.inkColor}
              mutedColor={spec.mutedColor}
              borderColor={`${spec.accentColor}35`}
            />

            {/* Optional Yaadein Gallery Add-On (OFF by default in standalone mode) */}
            {data.yaadeinGallery.enabled && (
              <YaadeinGalleryBridge
                gallery={data.yaadeinGallery}
                accentColor={spec.accentColor}
                surfaceColor="#FFFFFF"
                textColor={spec.inkColor}
                mutedColor={spec.mutedColor}
                borderColor={`${spec.accentColor}35`}
              />
            )}

            <footer className="pb-10 text-center text-[10px] tracking-widest uppercase opacity-65">
              {ui.madeWith}
            </footer>
          </div>
        </div>

        {/* Floating Music Toggle */}
        {data.audio.enabled && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicPlaying ? ui.muteMusic : ui.playMusic}
            className="fixed right-4 bottom-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#1C2836] text-white shadow-xl transition-transform hover:scale-105"
          >
            {musicPlaying ? (
              <Volume2 className="h-4 w-4 animate-pulse" />
            ) : (
              <Music className="h-4 w-4" />
            )}
            {musicPlaying && <Pause className="sr-only" />}
          </button>
        )}

        {/* Hotel Details Modal */}
        {activeHotel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-xs overflow-hidden rounded-2xl bg-white shadow-2xl">
                           <div
                className="flex h-24 w-full items-center justify-center"
                style={{ backgroundColor: `${spec.accentColor}14` }}
              >
                <Hotel className="h-8 w-8" style={{ color: spec.accentColor }} aria-hidden="true" />
              </div>
             <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-serif-playfair text-xl">{activeHotel.name}</h4>
                  <button
                    type="button"
                    aria-label={ui.closeHotel}
                    onClick={() => setActiveHotel(null)}
                    className="cursor-pointer rounded-full p-1 hover:bg-black/5"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase" style={{ color: spec.accentColor }}>
                  {activeHotel.tag}
                </p>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: spec.mutedColor }}>
                  {activeHotel.description}
                </p>
                {activeHotel.bookingNote && (
                  <p className="mt-3 rounded-lg bg-[#F4F8FC] p-2.5 text-[11px] font-medium">
                    {activeHotel.bookingNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </ContentTag>
    </div>
  );

  if (useOverrideReveal && revealOverride) {
    return (
      <RevealOverlay
        key={`${revealOverride}-${data.openingVideo?.videoId ?? "default"}`}
        styleType={revealOverride}
        headline={data.headline}
        eyebrow={data.eyebrow}
        monogram={data.honorees.monogram || "✦"}
        displayDate={data.displayDate}
        displayTime={data.displayTime}
        photoUrl={data.honorees.photoUrl}
        openingVideoId={data.openingVideo?.videoId}
        bgColor={spec.doorColor || spec.accentColor}
        accentColor="#FFFFFF"
        textColor="#FFFFFF"
        autoSkipInEdit={(mode === "edit" || mode === "preview") && !playReveal}
        onUnveil={() => {
          if (data.audio.enabled && data.audio.audioUrl) {
            if (!audioRef.current) {
              audioRef.current = new Audio(data.audio.audioUrl);
              audioRef.current.loop = true;
            }
            audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
          }
        }}
      >
        {storyBody}
      </RevealOverlay>
    );
  }

  return storyBody;
}
