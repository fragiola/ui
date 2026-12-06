<script setup lang="ts">
import { PlayIcon } from "@lucide/vue";
import { Clickable } from "#/components/atoms/clickable";
import { AspectRatio } from "#/components/ui/aspect-ratio";

const RATIOS = [
    ["1 / 1", 1],
    ["4 / 3", 4 / 3],
    ["16 / 9", 16 / 9],
] as const;

// A course page, in the default look: the lesson's video frame at 16:9,
// its play button centred over it, and the frame's height following its
// width as the page narrows. The box clips its content, so `rounded-lg` on
// it rounds what is inside. Then the common ratios side by side, each box
// as wide as the others and as tall as its ratio says.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <figure class="flex max-w-lg flex-col gap-2">
            <AspectRatio
                :ratio="16 / 9"
                class="flex items-center justify-center rounded-lg border border-palette-line bg-palette-soft"
            >
                <Clickable.Button class="palette-neutral rounded-pill" shape="square" aria-label="Play lesson 3">
                    <PlayIcon />
                </Clickable.Button>
            </AspectRatio>
            <figcaption class="text-sm text-palette-accent/85">Lesson 3 · Composing palettes (12 min)</figcaption>
        </figure>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">ratios</span>
            <div class="flex flex-wrap items-start gap-4">
                <div v-for="[label, ratio] in RATIOS" :key="label" class="w-32">
                    <AspectRatio
                        :ratio="ratio"
                        class="flex items-center justify-center rounded-md border border-dashed border-palette-line font-mono text-xs text-palette-accent/85"
                    >
                        {{ label }}
                    </AspectRatio>
                </div>
            </div>
        </div>
    </div>
</template>
