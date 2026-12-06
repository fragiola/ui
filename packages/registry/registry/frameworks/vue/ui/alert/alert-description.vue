<script setup lang="ts">
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Description — secondary text, in the text column.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="alert-description"
        :class="
            cn(
                'group-has-data-[slot=alert-icon]/alert:col-start-2',
                foundation.secondary(),
                'text-sm [&_p]:leading-relaxed',
                props.class,
            )
        "
    ><slot /></div>
</template>
