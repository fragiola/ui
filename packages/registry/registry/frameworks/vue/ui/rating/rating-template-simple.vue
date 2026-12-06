<script setup lang="ts">
import RatingHiddenInput from "./rating-hidden-input.vue";
import RatingItem from "./rating-item.vue";
import RatingRoot from "./rating-root.vue";

// Template.Simple — the common rating: a star per step of `count` (5),
// each named by its score in English (1 star, 2 stars, and 2.5 stars on the
// star that holds a half value), and the HiddenInput. Every Root prop and
// `v-model:value` falls through; `class` goes to the row. Name it
// (`aria-label`).

/** A star named by its score: 3 stars, or 2.5 stars on the star that holds a half value. */
function starName(index: number, value: number): string {
    const score = value === index - 0.5 ? value : index;
    const unit = score === 1 ? "star" : "stars";
    return `${score} ${unit}`;
}
</script>

<template>
    <RatingRoot v-slot="{ items, value }">
        <RatingItem v-for="index in items" :key="index" :index="index" :aria-label="starName(index, value)" />
        <RatingHiddenInput />
    </RatingRoot>
</template>
