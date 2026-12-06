import Indicator from "./progress-indicator.vue";
import Label from "./progress-label.vue";
import Root from "./progress-root.vue";
import Track from "./progress-track.vue";
import Value from "./progress-value.vue";

// Progress — the rail without the interaction, in Vue (React's:
// ui/progress.tsx). The same `track` family as the slider; tone is a palette
// class from outside (`class="palette-orange"`). Fragiola Primitives'
// Progress supplies the ARIA, determinate and indeterminate.

export const Progress = {
    Root,
    Track,
    Indicator,
    Value,
    Label,
};
