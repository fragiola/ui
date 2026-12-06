import Item from "./segmented-control-item.vue";
import ItemText from "./segmented-control-item-text.vue";
import Root from "./segmented-control-root.vue";

// Segmented Control — one value of a few, side by side (a view switcher, a
// unit, a density), in Vue (React's: ui/segmented-control.tsx). A radio
// group with a mark that slides to the checked segment: arrows move the
// focus and check, RTL swaps Left and Right. Primitives-backed in React
// (Base UI has none); the look composes the foundation: a `box` root,
// `current` segments and the sliding `current` fill. No variant, no size.

export const SegmentedControl = {
    Root,
    Item,
    ItemText,
};
