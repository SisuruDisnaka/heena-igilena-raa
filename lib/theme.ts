/** Reads a palette colour from the CSS theme tokens in app/globals.css (`--c-*`, written as "r,g,b"), so canvas and
 *  WebGL effects use exactly the same colours as the stylesheet. Falls back to the given triplet if unavailable. */
export function themeRGB(name: string, fallback: string): string {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(`--c-${name}`).trim();
    return /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(v) ? v.replace(/\s+/g, '') : fallback;
  } catch {
    return fallback;
  }
}

/** Same as themeRGB, as numbers. */
export function themeRGBArray(name: string, fallback: string): [number, number, number] {
  const [r, g, b] = themeRGB(name, fallback).split(',').map(Number);
  return [r, g, b];
}
