<script setup lang="ts">
import { Tabs as TabsPrimitive } from "@fragiola/primitives-vue/tabs";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Indicator — placed by the CSS variables the primitive sets inline
// (--active-tab-left/top/width/height), consumed through classes; the
// primitive tracks resize and RTL. `bg-palette-ring` is the colour of every
// "on" mark, so the underline reads in any palette.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TabsPrimitive.Indicator data-slot="tabs-indicator" :class="cn('absolute rounded-sm bg-palette-ring transition-all duration-200', 'data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:left-(--active-tab-left) data-[orientation=horizontal]:w-(--active-tab-width)', 'data-[orientation=vertical]:inset-e-0 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:top-(--active-tab-top) data-[orientation=vertical]:h-(--active-tab-height)', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TabsPrimitive.Indicator>
</template>
