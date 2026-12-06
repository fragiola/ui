<script setup lang="ts">
import Label from "./color-slider-label.vue";
import Output from "./color-slider-output.vue";
import Root from "./color-slider-root.vue";
import Thumb from "./color-slider-thumb.vue";
import Track from "./color-slider-track.vue";

type Channel =
    | "red"
    | "green"
    | "blue"
    | "hue"
    | "saturation"
    | "lightness"
    | "brightness"
    | "alpha";

/** A channel's name, for the template's label (English, as its copy). */
const CHANNEL_NAMES: Record<Channel, string> = {
    red: "Red",
    green: "Green",
    blue: "Blue",
    hue: "Hue",
    saturation: "Saturation",
    lightness: "Lightness",
    brightness: "Brightness",
    alpha: "Alpha",
};

// Template.Simple — the common slider: its label (`label`, default the
// channel's name), the channel's value, the track and the thumb. Every
// other Root attribute (`v-model:value`, `class`) falls through to the root.
const props = defineProps<{ channel: Channel; label?: string }>();
</script>

<template>
    <Root :channel="props.channel">
        <Label>{{ props.label ?? CHANNEL_NAMES[props.channel] }}</Label>
        <Output />
        <Track>
            <Thumb />
        </Track>
    </Root>
</template>
