<script setup lang="ts">
import { Slider as SliderPrimitive } from "@fragiola/primitives-vue/slider";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — disabled like every control: the foundation's `disabled`, which
// Fragiola Primitives marks `data-disabled`. `v-model:value` (a number or a
// list of them), `min`, `max`, `step` and `orientation` fall through.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SliderPrimitive.Root
        data-slot="slider"
        :class="
            cn(
                foundation.disabled(),
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SliderPrimitive.Root>
</template>
