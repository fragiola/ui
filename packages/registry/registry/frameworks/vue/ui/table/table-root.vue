<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Root — the <table>, in a wrapper that scrolls it sideways on a small
// screen. The consumer's attributes land on the table.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div class="relative w-full overflow-auto">
        <table
            data-slot="table"
            v-bind="$attrs"
            :class="
                cn(
                    'w-full caption-bottom text-sm',
                    props.class,
                )
            "
        ><slot /></table>
    </div>
</template>
