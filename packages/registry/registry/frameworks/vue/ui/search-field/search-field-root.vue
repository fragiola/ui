<script setup lang="ts">
import { SearchField as SearchFieldPrimitive } from "@fragiola/primitives-vue/search-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Root — the control's area (`field.body`), inside a Field.Row that draws the
// box. `v-model:value` and `@submit` (Enter, with the query) fall through to
// Fragiola Primitives' SearchField.Root; Escape clears it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SearchFieldPrimitive.Root data-slot="search-field" :class="cn(field.body(), 'items-center', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SearchFieldPrimitive.Root>
</template>
