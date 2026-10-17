import { describe, expect, it } from "vitest";
import { screenProfile } from "./profile";

describe("screenProfile", () => {
  it("treats a 1080x1920 display as the portrait TV", () => expect(screenProfile(1080, 1920, "0")).toBe("tv-portrait"));
  it("treats a 4K portrait display as the portrait TV", () => expect(screenProfile(2160, 3840, "0")).toBe("tv-portrait"));
  it("treats an Android phone as phone", () => expect(screenProfile(412, 915, "0")).toBe("phone"));
  it("treats a landscape LG with 90° rotation as rotated TV", () => expect(screenProfile(1920, 1080, "90")).toBe("tv-rotated"));
  it("falls back to desktop for landscape browsers", () => expect(screenProfile(1440, 900, "0")).toBe("desktop"));
});
