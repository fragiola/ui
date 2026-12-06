import Link from "./link-anchor.vue";

// Link — a link that knows `current` (`aria-current="page"`) and `disabled`
// (still in the tab order and announced, its press navigating nowhere), in
// Vue (React's: ui/link.tsx). Primitives-backed: it wraps Fragiola
// Primitives' Link, as on every base.

export { Link };
