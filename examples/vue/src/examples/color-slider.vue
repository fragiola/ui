<script setup lang="ts">
import { ref } from "vue";
import { ColorSlider } from "#/components/ui/color-slider";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";

// A badge colour in the default look: three `ColorSlider.Template.Simple`
// over one hsl value (hue, saturation, lightness) and its alpha. Each track
// is drawn in its channel's gradient, the colour being picked, never a
// palette; the alpha track shows the checkerboard through. Drag a thumb or
// use the arrows (Shift and Page Up / Page Down take bigger steps). Then a
// slider composed from its parts in rgb, a vertical one and a disabled one.
const value = ref<Color | string>("hsla(262, 80%, 60%, 0.9)");

const CHANNELS = ["hue", "saturation", "lightness", "alpha"] as const;
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-sm items-start gap-4">
            <ColorSwatch :color="value" aria-label="Badge color" class="size-16" />
            <div class="flex grow flex-col gap-4">
                <ColorSlider.Template.Simple
                    v-for="channel in CHANNELS"
                    :key="channel"
                    v-model:value="value"
                    :channel="channel"
                    color-space="hsl"
                />
            </div>
        </div>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">red, from the parts</span>
                <ColorSlider.Root channel="red" default-value="rgb(200, 80, 40)" class="w-56">
                    <ColorSlider.Label>Red</ColorSlider.Label>
                    <ColorSlider.Output />
                    <ColorSlider.Track>
                        <ColorSlider.Thumb />
                    </ColorSlider.Track>
                </ColorSlider.Root>
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                <ColorSlider.Root
                    channel="hue"
                    default-value="hsl(200, 90%, 50%)"
                    orientation="vertical"
                    class="h-40"
                >
                    <ColorSlider.Track>
                        <ColorSlider.Thumb aria-label="Hue, vertical" />
                    </ColorSlider.Track>
                </ColorSlider.Root>
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <ColorSlider.Template.Simple channel="hue" default-value="hsl(20, 90%, 50%)" disabled class="w-56" />
            </div>
        </div>
    </div>
</template>
