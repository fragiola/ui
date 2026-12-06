<script setup lang="ts">
import type { CascadeItem } from "@fragiola/primitives-vue/cascade-select";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import Content from "./cascade-select-content.vue";
import Item from "./cascade-select-item.vue";
import Level from "./cascade-select-level.vue";
import Root from "./cascade-select-root.vue";
import Trigger from "./cascade-select-trigger.vue";
import Value from "./cascade-select-value.vue";

// The common cascade select: the trigger, and a level per depth of the tree.
// `v-model:value`, `name`, `disabled` and every other Root prop fall through
// to the Root; `class` and `aria-labelledby` go to the trigger.
const props = defineProps<{
    items: readonly CascadeItem[];
    placeholder?: string;
    /** Shows the whole path joined by it, instead of the last label. */
    separator?: string;
    class?: HTMLAttributes["class"];
    ariaLabelledby?: string;
}>();

function depthOf(items: readonly CascadeItem[]): number {
    let depth = 0;
    for (const item of items) {
        if (item.children?.length) {
            depth = Math.max(depth, depthOf(item.children));
        }
    }
    return depth + 1;
}

const levels = computed(() =>
    Array.from({ length: depthOf(props.items) }, (_, depth) => depth),
);
</script>

<template>
    <Root :items="props.items">
        <Trigger :class="cn(props.class)" :aria-labelledby="props.ariaLabelledby">
            <Value :placeholder="props.placeholder" :separator="props.separator" />
        </Trigger>
        <Content>
            <Level v-for="depth in levels" :key="depth" :depth="depth">
                <template #default="{ items: entries }">
                    <Item v-for="entry in entries as readonly CascadeItem[]" :key="entry.value" :value="entry.value">
                        {{ entry.label }}
                    </Item>
                </template>
            </Level>
        </Content>
    </Root>
</template>
