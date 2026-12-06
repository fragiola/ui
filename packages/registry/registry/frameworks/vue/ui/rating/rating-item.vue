<script setup lang="ts">
import { Rating as RatingPrimitive } from "@fragiola/primitives-vue/rating";
import { StarIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Item — one star (a `radio`), with the standalone focus ring; `index`
// falls through. Its default mark is a star drawn empty (`line`), half or
// whole (`ring`) from the star's state (`highlighted`, `half`), the preview
// included; the default slot replaces it and gets the state. Name it
// (`aria-label="3 stars"`).
const props = defineProps<{ index: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <RatingPrimitive.Item
        data-slot="rating-item"
        :index="props.index"
        :class="
            cn(
                foundation.focus(),
                `relative inline-flex shrink-0 cursor-pointer rounded-sm
                text-palette-line transition-colors duration-150
                data-readonly:cursor-default disabled:cursor-not-allowed
                [&_svg:not([class*='size-'])]:size-icon-lg`,
                props.class,
            )
        "
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state">
                <StarIcon aria-hidden="true" class="fill-current" />
                <span
                    aria-hidden="true"
                    :class="
                        cn(
                            'absolute inset-y-0 start-0 flex overflow-hidden text-palette-ring',
                            state.half ? 'w-1/2' : state.highlighted ? 'w-full' : 'w-0',
                        )
                    "
                >
                    <StarIcon class="shrink-0 fill-current" />
                </span>
            </slot>
        </template>
    </RatingPrimitive.Item>
</template>
