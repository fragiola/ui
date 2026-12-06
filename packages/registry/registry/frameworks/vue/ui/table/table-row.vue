<script setup lang="ts">
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Row — hover and selection from the foundation, a `line` rule under it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <tr
        data-slot="table-row"
        :class="
            cn(
                foundation.hoverRow(),
                foundation.selected(),
                'border-b border-palette-line transition-colors duration-150',
                props.class,
            )
        "
    ><slot /></tr>
</template>
