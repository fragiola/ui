<script setup lang="ts">
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Description — secondary text, its width kept readable.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <p
        data-slot="empty-description"
        :class="
            cn(
                foundation.secondary(),
                'text-sm leading-relaxed',
                props.class,
            )
        "
    ><slot /></p>
</template>
