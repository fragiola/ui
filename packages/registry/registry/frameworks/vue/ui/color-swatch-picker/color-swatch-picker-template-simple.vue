<script setup lang="ts">
import type { Color } from "@fragiola/primitives-vue/color-swatch";
import { ColorSwatch } from "#/ui/color-swatch";
import Item from "./color-swatch-picker-item.vue";
import Root from "./color-swatch-picker-root.vue";

type Entry = Color | string | { value: Color | string; label: string };

// Template.Simple — the common swatch picker: one option per colour of
// `colors` (a string or a `Color`; give `{ value, label }` to name it).
// Every other Root attribute (`v-model:value`, `class`) falls through to the
// list. Name it (`aria-label`).
const props = defineProps<{ colors: readonly Entry[] }>();

function named(entry: Entry): { value: Color | string; label?: string } {
    return typeof entry === "object" && "label" in entry ? entry : { value: entry };
}
</script>

<template>
    <Root>
        <!-- a palette may repeat a colour; its place is its identity -->
        <Item v-for="(entry, index) in props.colors" :key="index" :value="named(entry).value">
            <ColorSwatch :color="named(entry).value" :aria-label="named(entry).label" />
        </Item>
    </Root>
</template>
