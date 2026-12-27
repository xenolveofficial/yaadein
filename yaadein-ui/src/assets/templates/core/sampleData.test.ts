import { describe, expect, it } from "vitest";
import { buildThemeData } from "./sampleData";
import { buildWhatsAppLink } from "./links";

describe("buildThemeData", () => {
  it("keeps the default WhatsApp number when a template overrides only the rsvp text", () => {
    const data = buildThemeData("wedding", "wedding-mediterranean-balcony");
    expect(data.rsvp.deadlineText).toBe("Please reply by March 20th, 2027");
    expect(buildWhatsAppLink(data.rsvp.whatsappNumber, "hi")).not.toBeNull();
  });

  it("returns the category defaults for an unknown template id", () => {
    const data = buildThemeData("wedding", "does-not-exist");
    expect(data.rsvp.whatsappNumber).toBeTruthy();
  });
});
