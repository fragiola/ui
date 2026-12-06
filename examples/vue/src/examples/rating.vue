<script setup lang="ts">
import { ref } from "vue";
import { Text } from "#/components/atoms/text";
import { Rating } from "#/components/ui/rating";

// The chromatic palettes. A filled star is "on", so it is the palette's
// `ring`: swapping the class recolours the stars. Literal here because
// examples are published source (the code panel shows this file verbatim,
// with a copy button).
const CHROMATIC = ["blue", "purple", "green", "orange", "rose"] as const;

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// A product review in the default look: Rating.Template.Simple, named by
// its label through `aria-labelledby`. The arrows, Home and End move the
// score, a mouse previews the value under it and a press chooses it; each
// star is named by its score. Then the average shown read-only in half
// steps (still focusable, nothing changes it), a half-step picker with a
// second press clearing it, a disabled one, and last the same rating in
// each chromatic palette.
const score = ref(4);
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-4">
            <div class="flex flex-col gap-2">
                <Text.Label id="review-label">Your rating</Text.Label>
                <div class="flex items-center gap-3">
                    <Rating.Template.Simple v-model:value="score" aria-labelledby="review-label" name="rating" />
                    <span class="text-sm text-palette-accent/85">{{ LABELS[score] || "Not rated" }}</span>
                </div>
            </div>

            <div class="flex items-center gap-3">
                <Rating.Template.Simple aria-label="Average rating" :value="4.5" allow-half read-only />
                <span class="text-sm text-palette-accent/85">4.5 out of 5, from 128 reviews</span>
            </div>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Rating.Template.Simple aria-label="Half steps" :default-value="2.5" allow-half allow-clear />
                <Rating.Template.Simple aria-label="Rating, disabled" :default-value="3" disabled />
            </div>
        </div>

        <!-- the same rating, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Rating.Template.Simple
                    v-for="palette in CHROMATIC"
                    :key="palette"
                    :aria-label="`Rating, ${palette}`"
                    :default-value="2"
                    :count="3"
                    :class="`palette-${palette}`"
                />
            </div>
        </div>
    </div>
</template>
