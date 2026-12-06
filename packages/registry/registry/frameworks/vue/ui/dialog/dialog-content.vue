<script lang="ts">
import { Dialog as DialogPrimitive } from "@fragiola/primitives-vue/dialog";
import { createLayerParts } from "#/families/layer/parts";

const { Content: LayerContent } = createLayerParts(DialogPrimitive);
</script>

<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Content — the factory's panel, centred. The grid wrapper is the centring
// concern (fixed, inset-0, grid place-items-center), not a style variant of
// the panel. `z-50` lifts it over the backdrop's z-40; `relative` makes the
// panel the containing block of its close button (absolute top-4 end-4).
// `show-close` and every other attribute go to the panel, not the wrapper.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div class="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
        <LayerContent data-slot="dialog-content" :class="cn('relative w-full max-w-lg', props.class)" v-bind="$attrs">
            <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
        </LayerContent>
    </div>
</template>
