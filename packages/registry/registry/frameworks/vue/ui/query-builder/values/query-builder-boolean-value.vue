<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Switch } from "#/ui/switch";
import type { TextValueProps } from "./text-value";

// BooleanValue — a yes-or-no value (a `boolean` field): the registry's
// Switch, on for `true`.
//
// `class` again here: the part's own, merged with cn().
const props = defineProps<
    TextValueProps & { class?: HTMLAttributes["class"] }
>();
</script>

<template>
    <Switch.Root
        v-bind="props.control"
        :aria-label="props.name"
        :checked="props.state.value === true"
        :disabled="props.state.disabled"
        :class="cn(query.toggle(), props.class)"
        @update:checked="(checked: boolean) => props.set(checked)"
    >
        <Switch.Thumb />
    </Switch.Root>
</template>
