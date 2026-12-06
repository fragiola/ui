import { foundation } from "#/families/foundation";

// Text's classes, the same as React's (atoms/text/index.tsx says why each is
// what it is). The parts of this folder import them from here; index.ts
// re-exports them, as React exports them.

/** The settled secondary text: a byline, a hint. */
export const SECONDARY_TEXT = "text-palette-accent/85";

/** A link in running text, and a button that reads as one (Text.Clickable). */
export const LINK_TEXT = `${foundation.focus()} rounded-sm text-palette-contrast underline decoration-palette-line underline-offset-4 transition-colors duration-150 hover:decoration-current`;
