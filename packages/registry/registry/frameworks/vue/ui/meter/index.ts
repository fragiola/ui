import Indicator from "./meter-indicator.vue";
import Label from "./meter-label.vue";
import Root from "./meter-root.vue";
import Track from "./meter-track.vue";
import Value from "./meter-value.vue";

// Meter — a value within a known range (a quota, a storage, a score), in
// Vue (React's: ui/meter.tsx). The same `track` family as Progress and
// Slider; tone is a palette class, never a prop.

export const Meter = {
    Root,
    Label,
    Value,
    Track,
    Indicator,
};
