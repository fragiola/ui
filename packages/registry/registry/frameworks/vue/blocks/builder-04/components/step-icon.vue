<script setup lang="ts">
import type { LucideIcon } from "@lucide/vue";
import { KINDS, type StepKind } from "#/blocks/builder-04/data";
import { cn } from "#/lib/cn";

// A step's icon on a tile in its kind's colour (a recessed adornment, its
// palette's `soft`): blue triggers, green actions, purple conditions,
// orange delays, and danger while the validation finds the step loose.
// `iconOf` (which icon a step wears) is in step-format.ts.
const props = withDefaults(defineProps<{ kind: StepKind; icon: LucideIcon; danger?: boolean }>(), { danger: false });
</script>

<template>
    <span
        aria-hidden="true"
        :class="cn(props.danger ? 'palette-danger' : KINDS[props.kind].palette, 'grid size-8 shrink-0 place-items-center rounded-md bg-palette-soft text-palette-accent')"
    >
        <component :is="props.icon" class="size-icon" />
    </span>
</template>
