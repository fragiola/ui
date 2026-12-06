<script setup lang="ts">
import Input from "./color-area-input.vue";
import Root from "./color-area-root.vue";
import Thumb from "./color-area-thumb.vue";

type Channel =
    | "red"
    | "green"
    | "blue"
    | "hue"
    | "saturation"
    | "lightness"
    | "brightness"
    | "alpha";

/** A channel's name, for the inputs of the template (English, as its copy). */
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

// Template.Simple — the common area: saturation across, brightness up (the
// hsb square under a hue slider), its thumb and both inputs named after
// their channels. Every other Root attribute (`v-model:value`, `class`)
// falls through to the area. Name it (`aria-label`, default "Color").
const props = withDefaults(
    defineProps<{
        xChannel?: Channel;
        yChannel?: Channel;
        ariaLabel?: string;
    }>(),
    { xChannel: "saturation", yChannel: "brightness", ariaLabel: "Color" },
);
</script>

<template>
    <Root :x-channel="props.xChannel" :y-channel="props.yChannel" :aria-label="props.ariaLabel">
        <Thumb>
            <Input axis="x" :aria-label="CHANNEL_NAMES[props.xChannel]" />
            <Input axis="y" :aria-label="CHANNEL_NAMES[props.yChannel]" />
        </Thumb>
    </Root>
</template>
