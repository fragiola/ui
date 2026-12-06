<script setup lang="ts">
import { Progress } from "#/components/ui/progress";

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

const UPLOADS = [
    { name: "quarterly-report.pdf", value: 100 },
    { name: "team-photo.jpg", value: 64 },
    { name: "recording.mp4", value: 12 },
];

// An upload list in the default look: the fill is the palette's ring, the
// "on" colour, so with no palette class it is the floor's dark neutral.
// Then the indeterminate state (:value="null"), for work whose length is
// unknown, and last the same bar in each chromatic palette: the colour is
// the palette class on Progress.Root, there is no colour variant.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-sm flex-col gap-4">
            <Progress.Root v-for="upload in UPLOADS" :key="upload.name" :value="upload.value">
                <div class="flex items-center justify-between">
                    <Progress.Label>{{ upload.name }}</Progress.Label>
                    <Progress.Value />
                </div>
                <Progress.Track>
                    <Progress.Indicator />
                </Progress.Track>
            </Progress.Root>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">indeterminate</span>
            <Progress.Root :value="null" class="max-w-sm">
                <Progress.Label>Connecting…</Progress.Label>
                <Progress.Track>
                    <Progress.Indicator />
                </Progress.Track>
            </Progress.Root>
        </div>

        <!-- the same bar, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-4">
                <Progress.Root
                    v-for="palette in CHROMATIC"
                    :key="palette"
                    :value="65"
                    :aria-label="palette"
                    :class="`palette-${palette} w-20`"
                >
                    <Progress.Track>
                        <Progress.Indicator />
                    </Progress.Track>
                </Progress.Root>
            </div>
        </div>
    </div>
</template>
