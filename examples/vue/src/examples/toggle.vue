<script setup lang="ts">
import { BoldIcon, ItalicIcon, PinIcon, UnderlineIcon } from "@lucide/vue";
import { Toggle } from "#/components/ui/toggle";

// The surface-tier palettes: the neutral surface with one chromatic ring.
// Literal here because examples are published source (the code panel shows
// this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A note's formatting in the default look: icon toggles named by their
// `aria-label`, and an outline toggle with its text. A pressed toggle is
// `current` (soft, contrast text, medium weight), like the current tab; it
// carries no palette class. Then the disabled state, and last the same
// toggle in each surface-ring palette: only the focus ring changes.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-center gap-3">
            <div class="flex items-center gap-1">
                <Toggle shape="square" aria-label="Bold" default-pressed>
                    <BoldIcon />
                </Toggle>
                <Toggle shape="square" aria-label="Italic">
                    <ItalicIcon />
                </Toggle>
                <Toggle shape="square" aria-label="Underline">
                    <UnderlineIcon />
                </Toggle>
            </div>
            <Toggle variant="outline">
                <PinIcon />
                Pin note
            </Toggle>
        </div>

        <!-- a captioned row: the caption is a <span>, not a heading -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
                <Toggle shape="square" aria-label="Bold, disabled" disabled>
                    <BoldIcon />
                </Toggle>
                <Toggle variant="outline" default-pressed disabled>Pinned</Toggle>
            </div>
        </div>

        <!-- the same toggle, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
                <Toggle
                    v-for="palette in SURFACE_RING"
                    :key="palette"
                    variant="outline"
                    default-pressed
                    :class="`palette-${palette}`"
                >
                    Pinned
                </Toggle>
            </div>
        </div>
    </div>
</template>
