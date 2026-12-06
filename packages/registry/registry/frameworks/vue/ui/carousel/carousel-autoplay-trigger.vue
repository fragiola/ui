<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import { PauseIcon, PlayIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// AutoplayTrigger — a ghost icon button (Clickable.Button through `as`),
// Pause or Play with its sr-only name. Its own content (the default slot
// gets `{ state }`) replaces both; the consumer's class falls through to the
// button, which merges it.
</script>

<template>
    <CarouselPrimitive.AutoplayTrigger
        data-slot="carousel-autoplay-trigger"
        :as="Clickable.Button"
        variant="ghost"
        shape="square"
        size="sm"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default" #default="{ state }">
            <template v-if="state.playing">
                <PauseIcon />
                <span class="sr-only">Stop slide rotation</span>
            </template>
            <template v-else>
                <PlayIcon />
                <span class="sr-only">Start slide rotation</span>
            </template>
        </template>
    </CarouselPrimitive.AutoplayTrigger>
</template>
