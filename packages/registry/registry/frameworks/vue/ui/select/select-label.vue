<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Label — a group's label (menu.label); it sits inside a Group.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SelectPrimitive.GroupLabel data-slot="select-label" :class="cn(menu.label(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SelectPrimitive.GroupLabel>
</template>
