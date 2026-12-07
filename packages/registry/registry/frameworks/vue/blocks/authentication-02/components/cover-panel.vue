<script setup lang="ts">
import { CheckIcon } from "@lucide/vue";
import { HIGHLIGHTS, TESTIMONIAL } from "#/blocks/authentication-02/data";

// The cover beside the form: a panel in palette-blue, its text in the
// palette's `contrast` (the content on a ground you painted). It is
// complementary, so it is an `aside`, and it is hidden on a phone, where
// the form takes the whole column.
</script>

<template>
    <aside
        aria-label="Why teams use Acme"
        class="palette-blue hidden flex-col justify-between gap-10 bg-palette-base p-10 text-palette-contrast md:flex"
    >
        <ul class="flex flex-col gap-3 text-sm font-medium">
            <li v-for="highlight in HIGHLIGHTS" :key="highlight" class="flex items-center gap-2">
                <CheckIcon aria-hidden="true" class="size-icon" />
                {{ highlight }}
            </li>
        </ul>
        <figure class="flex flex-col gap-4">
            <blockquote class="text-lg font-medium leading-relaxed">
                <p>“{{ TESTIMONIAL.quote }}”</p>
            </blockquote>
            <figcaption class="text-sm">
                <span class="font-semibold">{{ TESTIMONIAL.name }}</span>
                <span aria-hidden="true"> · </span>
                <span>{{ TESTIMONIAL.role }}</span>
            </figcaption>
        </figure>
    </aside>
</template>
