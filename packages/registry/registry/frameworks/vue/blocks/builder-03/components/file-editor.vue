<script setup lang="ts">
import { computed } from "vue";
import { FILES } from "#/blocks/builder-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// An editor tab's content: the file's source, read only, with its line
// numbers. The browser makes the scrolling region a tab stop, so the
// keyboard can scroll it; the ring is the inset one.
const props = defineProps<{ fileId: string }>();

const file = computed(() => FILES[props.fileId]);
const lines = computed(() => file.value?.source.split("\n") ?? []);
</script>

<!-- A <pre> keeps the template's whitespace: its content stays on one line. -->
<template>
    <pre v-if="file" :class="cn(foundation.focusInset(), 'h-full overflow-auto p-4 font-mono text-xs leading-relaxed')"><span v-for="(line, index) in lines" :key="index" class="block"><span aria-hidden="true" class="inline-block w-8 pe-3 text-end text-palette-accent/85 select-none">{{ index + 1 }}</span>{{ line }}</span></pre>
</template>
