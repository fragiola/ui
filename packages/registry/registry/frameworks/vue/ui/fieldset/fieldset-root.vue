<script setup lang="ts">
import { Fieldset as FieldsetPrimitive } from "@fragiola/primitives-vue/fieldset";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — a native `<fieldset>` named by its Legend. `disabled` falls through
// to Fragiola Primitives' Fieldset.Root and disables every field inside it.
// It draws no box: the fields inside it are the boxes, a column apart.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FieldsetPrimitive.Root
        data-slot="fieldset"
        :as="props.as"
        :class="cn('m-0 flex min-w-0 flex-col gap-4 border-0 p-0', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FieldsetPrimitive.Root>
</template>
