import type { TemplateLoader } from "../core/types";

/**
 * Dynamic import map enabling automatic Next.js per-template code splitting.
 * Adding a new template only requires adding 1 metadata entry and 1 loader line.
 */
export const TEMPLATE_LOADERS: Record<string, TemplateLoader> = {
  // Wedding (Cinematic Story + Cultural Illustrated + Couture)
  "wedding-mediterranean-balcony": () => import("../categories/wedding/MediterraneanBalconyDoors"),
  "wedding-azure-sea-vows": () => import("../categories/wedding/AzureSeaVowsCinematic"),
  "wedding-lavender-tulle": () => import("../categories/wedding/LavenderTulleRomance"),
  "wedding-blush-petals": () => import("../categories/wedding/BlushPetalRomance"),
  "wedding-bordeaux-lace": () => import("../categories/wedding/BordeauxLaceRomance"),
  "wedding-white-feathers": () => import("../categories/wedding/WhiteFeathersRomance"),
  "wedding-crimson-key-door": () => import("../categories/wedding/CrimsonKeyDoorRomance"),
  "wedding-indian-palace-fireworks": () => import("../categories/wedding/IndianPalaceFireworksRomance"),
  "wedding-lotus-palace": () => import("../categories/wedding/LotusPalaceJaipurRomance"),
  "wedding-gold-arch-nikah": () => import("../categories/wedding/GoldArchNikahRoyale"),
  "wedding-arabian-sunset-veil": () => import("../categories/wedding/ArabianSunsetVeilRomance"),
  "wedding-laylat-al-omr": () => import("../categories/wedding/LaylatAlOmrGoldRomance"),
  "wedding-mother-of-pearl": () => import("../categories/wedding/MotherOfPearlGlowRomance"),
  "wedding-crimson-curtain": () => import("../categories/wedding/CrimsonCurtainGlitterRomance"),
  "wedding-starlight-butterfly": () => import("../categories/wedding/StarlightButterflySpotlightRomance"),
  "wedding-fairytale-lavender-waltz": () => import("../categories/wedding/FairytaleLavenderWaltzRomance"),
  "wedding-velvet-cloud": () => import("../categories/wedding/VelvetCloudSpotlightRomance"),
  "wedding-burning-heart-gala": () => import("../categories/wedding/BurningHeartGalaRomance"),
  "wedding-gold-tray-love": () => import("../categories/wedding/GoldTrayAtelierRomance"),
  "wedding-carmin-vows": () => import("../categories/wedding/CarminVowsSalonRomance"),
  "wedding-muslim-nikah": () => import("../categories/wedding/MuslimNikahSilk"),
  "wedding-marwari-mehendi": () => import("../categories/wedding/MarwariUmbrellaMehendi"),
  "wedding-hindu-phere": () => import("../categories/wedding/HinduMandapPhere"),
  "wedding-christian-chapel": () => import("../categories/wedding/ChristianChapelFlorals"),
  "wedding-jain-heritage": () => import("../categories/wedding/JainAhimsaHeritage"),
  "wedding-sikh-anand-karaj": () => import("../categories/wedding/SikhAnandKarajRoyal"),
  "wedding-emerald-jharokha": () => import("../categories/wedding/EmeraldJharokhaRoyal"),
  "wedding-burgundy-wax-seal": () => import("../categories/wedding/BurgundyWaxSealRomance"),
  "wedding-udaipur-palace": () => import("../categories/wedding/UdaipurPalaceTerracotta"),
  "wedding-vogue-noir": () => import("../categories/wedding/VogueNoirEditorial"),
  "wedding-amalfi-botanical": () => import("../categories/wedding/AmalfiBotanicalSage"),

  // Birthday (Kids Illustrated + Milestone + Cinematic Soiree)
  "birthday-soiree-palazzo": () => import("../categories/birthday/SoireePalazzoBirthday"),
  "birthday-blue-velvet-box": () => import("../categories/birthday/BlueVelvetBoxBirthday"),
  "birthday-lace-envelope": () => import("../categories/birthday/BirthdayLaceEnvelopeGala"),
  "birthday-princess-ballgown": () => import("../categories/birthday/PrincessBallgownBirthday"),
  "birthday-swan-lake-soiree": () => import("../categories/birthday/SwanLakeTheatreSoiree"),
  "birthday-princess-castle": () => import("../categories/birthday/PrincessEnchantedCastle"),
  "birthday-superhero-comic": () => import("../categories/birthday/SuperheroComicAction"),
  "birthday-space-galaxy": () => import("../categories/birthday/SpaceGalaxyExplorer"),
  "birthday-dino-safari": () => import("../categories/birthday/DinoJungleSafari"),
  "birthday-studio-noir": () => import("../categories/birthday/Studio54DiscoNoir"),
  "birthday-pastel-confetti": () => import("../categories/birthday/PastelConfettiAtelier"),
  "birthday-champagne-toast": () => import("../categories/birthday/ChampagneToastSoiree"),
  "birthday-neon-electric": () => import("../categories/birthday/NeonArcadeElectric"),
  "birthday-sunlit-brunch": () => import("../categories/birthday/SunlitGardenBrunch"),
};