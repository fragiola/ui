<script setup lang="ts">
import { Listbox as ListboxPrimitive } from "@fragiola/primitives-vue/listbox";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Root — `menu.list`: the control box with a panel's radius. The value
// (`v-model:value`), `multiple`, `orientation`, `name` and the rest fall through to
// Fragiola Primitives' Listbox.Root. Give it a height (`max-h-*`) to make it
// scroll; name it with `aria-label` or `aria-labelledby`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ListboxPrimitive.Root data-slot="listbox" :class="cn(menu.list(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ListboxPrimitive.Root>
</template>
