<script setup lang="ts">
import {
    type CascadeItem,
    CascadeSelect as CascadeSelectPrimitive,
} from "@fragiola/primitives-vue/cascade-select";

// Root — the tree (`items`) and the chosen path (`v-model:value`,
// `v-model:open`); `name`, `value-separator`, `change-on-select` and `disabled`
// fall through to Fragiola Primitives' CascadeSelect.Root.
const props = defineProps<{ items: readonly CascadeItem[] }>();
</script>

<template>
    <CascadeSelectPrimitive.Root :items="props.items">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CascadeSelectPrimitive.Root>
</template>
