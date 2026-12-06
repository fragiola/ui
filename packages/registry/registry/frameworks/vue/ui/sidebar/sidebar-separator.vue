<script setup lang="ts">
import { Separator } from "#/ui/separator";

// Separator — the Separator, inset to the groups' padding. The inset is a
// wrapper's padding, not a margin: a horizontal Separator is `w-full`, and
// `w-full` plus a margin overflows the column. Every attribute (`class`
// included) goes to the Separator.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <div data-slot="sidebar-separator" class="px-2"><Separator v-bind="$attrs" /></div>
</template>
