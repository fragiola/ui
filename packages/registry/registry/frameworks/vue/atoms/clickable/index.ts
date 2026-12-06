import Button from "./clickable-button.vue";
import ExternalLink from "./clickable-external-link.vue";
import Link from "./clickable-link.vue";

// Clickable — the button surface, in Vue (React's: atoms/clickable/index.tsx,
// which says why there is no tone prop and why size and shape stay
// orthogonal). One component, three parts: `Button` (Fragiola Primitives'
// Button), `Link` (a plain `<a>`; a router's link through `as` or the
// `#render` slot) and `ExternalLink` (Link's outbound defaults). Tone is a
// palette class from outside: `class="palette-danger"`.

export const Clickable = {
    Button,
    Link,
    ExternalLink,
};

export type { ClickableVariants } from "./variants";
export { clickable } from "./variants";
