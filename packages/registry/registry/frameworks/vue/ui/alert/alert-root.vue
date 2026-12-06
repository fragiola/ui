<script setup lang="ts">
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Root — the control box (`foundation.box`): a `line` stroke on a
// transparent ground, its text in `accent`. No live role: pass
// `role="alert"` for one inserted in response to an action, or
// `role="status"` for a polite one.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="alert"
        :class="
            cn(
                foundation.box(),
                'group/alert grid w-full grid-cols-1 items-start gap-x-3 gap-y-1',
                'rounded-lg px-4 py-3 text-sm',
                'has-data-[slot=alert-icon]:grid-cols-[auto_1fr]',
                props.class,
            )
        "
    ><slot /></div>
</template>
