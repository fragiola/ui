<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import { SearchIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Input — the search row: a glass, then the input with no body of its own
// (rule 3), over a `line` rule. The palette's focus is the highlighted item,
// so the input draws no ring. Every attribute (placeholder, aria-label...)
// goes to the input, not to the row.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="command-input-row" class="flex shrink-0 items-center gap-2 border-b border-palette-line px-3">
        <SearchIcon aria-hidden="true" :class="cn(foundation.secondary(), 'size-icon shrink-0')" />
        <CommandPrimitive.Input
            v-bind="$attrs"
            data-slot="command-input"
            :class="
                cn(
                    'h-11 w-full min-w-0 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85',
                    props.class,
                )
            "
        />
    </div>
</template>
