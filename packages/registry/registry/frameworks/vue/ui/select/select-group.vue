<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select";
</script>

<template>
    <SelectPrimitive.Group data-slot="select-group">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SelectPrimitive.Group>
</template>
