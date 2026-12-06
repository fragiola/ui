<script setup lang="ts">
import type { Color } from "@fragiola/primitives-vue/color-swatch";
import Controls from "./color-picker-controls.vue";
import Root from "./color-picker-root.vue";

type Swatch = Color | string | { value: Color | string; label: string };

// Template.Simple — the common picker: an area, a hue and an alpha slider,
// the colour's swatch and hex field, and an option per colour of
// `swatches`. Every other Root attribute (`v-model:value`, `class`) falls
// through to the root.
const props = defineProps<{ swatches?: readonly Swatch[] }>();
</script>

<template>
    <Root>
        <Controls :swatches="props.swatches" />
    </Root>
</template>
