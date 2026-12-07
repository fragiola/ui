<script setup lang="ts" generic="T extends SplitterTypes = AnyTypes">
import {
    type AnyTypes,
    type GroupProps,
    Splitter as SplitterPrimitive,
    type SplitterTypes,
} from "@fragiola/splitter-vue";
import type { HTMLAttributes } from "vue";
import { split } from "#/families/split";
import { cn } from "#/lib/cn";

// The outermost group creates the model (unless given one); a group inside
// a Panel nests in it. Its size is the consumer's. Its `id` is typed by the
// registry `T` (React's `Splitter.Group<T>`); `v-model:layout`, the events
// and the other props fall through to the primitive.
const props = defineProps<{
    id?: GroupProps<T>["id"];
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <SplitterPrimitive.Group :id="props.id" data-slot="splitter-group" :class="cn(split.group(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SplitterPrimitive.Group>
</template>
