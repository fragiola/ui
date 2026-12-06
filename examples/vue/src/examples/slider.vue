<script setup lang="ts">
import { Slider } from "#/components/ui/slider";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button).
const CHROMATIC = [
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
    "danger",
] as const;

// A search filter in the default look: a range slider (two thumbs) and a
// stepped one. The fill and the thumb's stroke are the palette's ring, the
// "on" colour, so with no palette class they are the floor's dark neutral.
// Then the disabled state and the vertical orientation, and last the same
// slider in each chromatic palette: the colour is the palette class on
// Slider.Root, there is no colour variant.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-sm flex-col gap-6">
            <Slider.Root :default-value="[120, 480]" :min="0" :max="600">
                <div class="flex items-center justify-between">
                    <Slider.Label>Price</Slider.Label>
                    <Slider.Value />
                </div>
                <Slider.Control>
                    <Slider.Track>
                        <Slider.Indicator />
                        <Slider.Thumb :index="0" aria-label="Minimum price" />
                        <Slider.Thumb :index="1" aria-label="Maximum price" />
                    </Slider.Track>
                </Slider.Control>
            </Slider.Root>

            <Slider.Root :default-value="4" :min="1" :max="5" :step="1">
                <div class="flex items-center justify-between">
                    <Slider.Label>Minimum rating</Slider.Label>
                    <Slider.Value />
                </div>
                <Slider.Control>
                    <Slider.Track>
                        <Slider.Indicator />
                        <Slider.Thumb />
                    </Slider.Track>
                </Slider.Control>
            </Slider.Root>
        </div>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <Slider.Root :default-value="40" disabled aria-label="Volume" class="w-40">
                    <Slider.Control>
                        <Slider.Track>
                            <Slider.Indicator />
                            <Slider.Thumb />
                        </Slider.Track>
                    </Slider.Control>
                </Slider.Root>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                <Slider.Root :default-value="50" orientation="vertical" aria-label="Level" class="h-24">
                    <Slider.Control>
                        <Slider.Track>
                            <Slider.Indicator />
                            <Slider.Thumb />
                        </Slider.Track>
                    </Slider.Control>
                </Slider.Root>
            </div>
        </div>

        <!-- the same slider, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-4">
                <Slider.Root
                    v-for="palette in CHROMATIC"
                    :key="palette"
                    :default-value="60"
                    :aria-label="palette"
                    :class="`palette-${palette} w-20`"
                >
                    <Slider.Control>
                        <Slider.Track>
                            <Slider.Indicator />
                            <Slider.Thumb />
                        </Slider.Track>
                    </Slider.Control>
                </Slider.Root>
            </div>
        </div>
    </div>
</template>
