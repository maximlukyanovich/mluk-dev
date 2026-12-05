import { Geist_Mono, Manrope, Unbounded } from "next/font/google";

// The kit's three families (tokens.json → type.families), with Cyrillic.
// theme.css builds --font-display / --font-sans / --font-mono from these
// variables, followed by the kit's fallbacks.
//
// `subsets` names what is preloaded: next/font declares every subset by
// `unicode-range` either way. Cyrillic stays preloaded on every page: without
// it a Russian page drew its first screen in the fallback font for 0.4–0.7 s
// on a slow network and shifted when the files came (measured 2026-12-05).
//
// Unbounded is drawn at 600 alone (the kit's display weight): a static 600
// instead of the variable axis is about 50 KB less on every page. A new
// display weight in the kit changes this weight too, or the browser fakes it.
const unbounded = Unbounded({
  weight: "600",
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});

const geistMono = Geist_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-geist-mono",
});

/** Class names that define the font variables; set them on <html>. */
export const fontVariables = [
  unbounded.variable,
  manrope.variable,
  geistMono.variable,
].join(" ");
