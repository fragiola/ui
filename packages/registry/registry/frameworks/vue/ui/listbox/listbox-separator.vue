<script setup lang="ts">
import { Listbox as ListboxPrimitive } from "@fragiola/primitives-vue/listbox";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Separator — `menu.separator`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ListboxPrimitive.Separator data-slot="listbox-separator" :class="cn(menu.separator(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ListboxPrimitive.Separator>
</template>
