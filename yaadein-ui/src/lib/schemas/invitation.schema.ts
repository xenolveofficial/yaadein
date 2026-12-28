import { z } from "zod";

export const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

export const invitationSlugSchema = z
  .string()
  .min(3, "URL name must be at least 3 characters")
  .max(40, "URL name cannot exceed 40 characters")
  .regex(
    SLUG_REGEX,
    "URL name can only contain lowercase letters, numbers, and single hyphens"
  )
  .refine((slug) => !slug.includes("--"), "URL name cannot contain consecutive hyphens");

export const invitationDetailsSchema = z.object({
  slug: invitationSlugSchema.optional().or(z.literal("")),
  language: z.enum(["en", "kn", "ta", "te", "ml"]),
  primaryDateISO: z.string().min(1, "Event date is required"),
  headline: z.string().max(120, "Headline is too long"),
  subheadline: z.string().max(160, "Subheadline is too long").optional(),
  primaryName: z.string().min(1, "Primary name is required").max(80),
  secondaryName: z.string().max(80).optional(),
  venueName: z.string().min(1, "Venue name is required").max(100),
  venueCity: z.string().min(1, "City is required").max(60),
  whatsappNumber: z
    .string()
    .regex(/^$|^\+?[0-9]{10,15}$/, "Please enter a valid WhatsApp phone number (10 to 15 digits)")
    .optional(),
});

export type InvitationDetailsFormData = z.infer<typeof invitationDetailsSchema>;
