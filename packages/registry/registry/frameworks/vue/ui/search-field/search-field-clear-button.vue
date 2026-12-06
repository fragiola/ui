<script setup lang="ts">
import { SearchField as SearchFieldPrimitive } from "@fragiola/primitives-vue/search-field";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// ClearButton — a small ghost Clickable at the inline end, hidden while the
// field is empty; it empties the field and returns the focus. Name it
// (`aria-label="Clear search"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SearchFieldPrimitive.ClearButton
        data-slot="search-field-clear-button"
        :class="
            cn(
                clickable({ variant: 'ghost', shape: 'square', size: 'sm' }),
                'me-0.5 shrink-0 text-palette-accent/85 data-empty:hidden',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default && !$slots.render" #default>
            <XIcon />
        </template>
    </SearchFieldPrimitive.ClearButton>
</template>
