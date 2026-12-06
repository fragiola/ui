<script setup lang="ts">
import { Listbox as ListboxPrimitive } from "@fragiola/primitives-vue/listbox";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// Group — options under a GroupLabel.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ListboxPrimitive.Group data-slot="listbox-group" :class="cn('flex flex-col gap-px', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ListboxPrimitive.Group>
</template>
