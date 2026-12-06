import HiddenInput from "./rating-hidden-input.vue";
import Item from "./rating-item.vue";
import Root from "./rating-root.vue";
import TemplateSimple from "./rating-template-simple.vue";

// Rating — a score chosen among stars, in Vue (React's: ui/rating.tsx,
// spec/rating.md, the APG's rating radio group). Primitives-backed: Fragiola
// Primitives' Rating. A filled star is "on", so it is `ring`; an empty one
// the `line` ground, as a rail. No family of its own.

export const Rating = {
    Root,
    Item,
    HiddenInput,
    Template: { Simple: TemplateSimple },
};
