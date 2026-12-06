<script setup lang="ts">
import { ColorPicker as ColorPickerPrimitive } from "@fragiola/primitives-vue/color-picker";
import { PipetteIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// EyeDropperTrigger — an outline square Clickable with a pipette; it renders
// only where the browser has the EyeDropper API (Chromium); name it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorPickerPrimitive.EyeDropperTrigger
        data-slot="color-picker-eye-dropper-trigger"
        :class="cn(clickable({ variant: 'outline', shape: 'square' }), foundation.disabled(), 'shrink-0', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default" #default><PipetteIcon /></template>
    </ColorPickerPrimitive.EyeDropperTrigger>
</template>
