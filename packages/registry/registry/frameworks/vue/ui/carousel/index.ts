import AutoplayTrigger from "./carousel-autoplay-trigger.vue";
import Indicator from "./carousel-indicator.vue";
import IndicatorGroup from "./carousel-indicator-group.vue";
import Item from "./carousel-item.vue";
import ItemGroup from "./carousel-item-group.vue";
import NextTrigger from "./carousel-next-trigger.vue";
import PrevTrigger from "./carousel-prev-trigger.vue";
import Root from "./carousel-root.vue";
import Viewport from "./carousel-viewport.vue";

// Carousel, in Vue (React's: ui/carousel.tsx): slides shown a page at a
// time, with Previous and Next, the slide picker's dots and an optional
// rotation the user can stop (the APG carousel). The slides scroll natively
// with CSS snapping; in RTL the first slide is on the right and Next goes
// left. Primitives-backed: Fragiola Primitives' Carousel.

export const Carousel = {
    Root,
    Viewport,
    ItemGroup,
    Item,
    PrevTrigger,
    NextTrigger,
    IndicatorGroup,
    Indicator,
    AutoplayTrigger,
};
