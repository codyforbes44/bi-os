// Screen profile: picks the layout family from the visible (post-rotation) size.
export type ScreenProfile = "tv-portrait" | "phone" | "tv-rotated" | "desktop";

export function screenProfile(width: number, height: number, rotation: string, coarse = false): ScreenProfile {
  const rotated = rotation === "90" || rotation === "270";
  // When the app is rotated in software, the user sees the swapped dimensions.
  const w = rotated ? height : width;
  const h = rotated ? width : height;
  if (rotated) return "tv-rotated";
  if (h > w && w < 700) return "phone";
  if (h > w && w >= 1000) return "tv-portrait";
  if (coarse && w < 700) return "phone";
  return "desktop";
}
