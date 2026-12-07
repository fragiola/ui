<script setup lang="ts" generic="T extends SplitterTypes = AnyTypes">
import {
    type AnyTypes,
    type PanelProps,
    Splitter as SplitterPrimitive,
    type SplitterTypes,
} from "@fragiola/splitter-vue";
import type { HTMLAttributes } from "vue";
import { split } from "#/families/split";
import { cn } from "#/lib/cn";

// A panel of the enclosing group. Its `id` is typed by the registry `T`
// (React's `Splitter.Panel<T>`); sizes, constraints, `collapsible`,
// `@resize`, `@collapse` and `@expand` fall through to the primitive.
const props = defineProps<{
    id?: PanelProps<T>["id"];
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <SplitterPrimitive.Panel :id="props.id" data-slot="splitter-panel" :class="cn(split.panel(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SplitterPrimitive.Panel>
</template>
