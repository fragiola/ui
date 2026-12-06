<script setup lang="ts">
import { Rating as RatingPrimitive } from "@fragiola/primitives-vue/rating";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — a row of stars, dimmed when disabled; name it (`aria-label`, or
// `aria-labelledby` a label's id). `v-model:value`, `count`, `allow-half`,
// `allow-clear`, `read-only`, `disabled`, `required` and `name` fall through
// to Fragiola Primitives' Rating.Root; its default slot gets `items` and
// `value`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <RatingPrimitive.Root
        data-slot="rating"
        :class="cn(foundation.disabled(), 'inline-flex items-center gap-0.5', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </RatingPrimitive.Root>
</template>
