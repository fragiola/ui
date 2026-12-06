<script setup lang="ts">
import { TagGroup as TagGroupPrimitive } from "@fragiola/primitives-vue/tag-group";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";

// Tag — one tag (`chip.tag`), at its `value`. The primitive marks the chosen
// tag `data-selected`; the foundation's `checked` reads `data-checked`, so
// the tag binds it from its state on its element (React's renderMarked), on
// `as`, a `div`, or the consumer's `#render` slot, whose `props` carry it.
const props = defineProps<{
    value: string;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();

const marked = (part: Record<string, unknown>, selected: boolean) => ({
    ...part,
    "data-checked": selected ? "" : undefined,
});
</script>

<template>
    <TagGroupPrimitive.Tag data-slot="tag-group-tag"
        :value="props.value" :class="cn(chip.tag(), props.class)">
        <template #render="{ props: part, state, children }">
            <slot
                v-if="$slots.render"
                name="render"
                :props="marked(part, state.selected)"
                :state="state"
                :children="children"
            />
            <component :is="props.as ?? 'div'" v-else v-bind="marked(part, state.selected)">
                <component :is="children" />
            </component>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope ?? {}" />
        </template>
    </TagGroupPrimitive.Tag>
</template>
