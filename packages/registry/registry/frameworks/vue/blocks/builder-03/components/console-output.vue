<script setup lang="ts">
import { CONSOLE_LINES } from "#/blocks/builder-03/data";

// The console border's panel: the dev server's output, as a log.
</script>

<template>
    <pre role="log" aria-label="Console output" class="h-full overflow-auto p-3 font-mono text-xs leading-relaxed text-palette-accent/85">{{ CONSOLE_LINES.join("\n") }}</pre>
</template>
