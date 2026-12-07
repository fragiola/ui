<script setup lang="ts">
import { type AsProp, Dockable as DockablePrimitive } from "@fragiola/dockable-vue";

// TabSetContent — the tabset's content area, where its selected tab's panel
// is positioned. Structural: no look of its own.
const props = defineProps<{ as?: AsProp }>();
</script>

<template>
    <DockablePrimitive.TabSetContent data-slot="dockable-tabset-content" :as="props.as">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DockablePrimitive.TabSetContent>
</template>
