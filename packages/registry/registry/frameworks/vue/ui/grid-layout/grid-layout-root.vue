<script setup lang="ts">
import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";
import { defineComponent, type HTMLAttributes, shallowRef, watchEffect } from "vue";
import { tile } from "#/families/tile";
import { cn } from "#/lib/cn";

// The grid, a `group` (the package sets no role): name it with
// `aria-label`. A refused drop turns it danger, from its state: a palette
// takes no Tailwind variant (families/tile.ts). The package has no function
// `class` (React's `className={(state) => …}`), so the state is read where
// the package gives it, in the default slot, by a probe that renders
// nothing; the root keeps its own element (a template ref's `$el` is the
// grid, as React's `ref`). The danger member comes last, so a palette class
// the consumer gives (the palette channel) does not swallow it. Its size
// across is its container's; its height follows the layout.
// `v-model:layout`, the events, `as`, the `#render` slot and the other
// props fall through.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const refused = shallowRef(false);

/** Reports the root's `dropRefused` to this part; renders nothing. */
const RefusedProbe = defineComponent({
    props: { value: { type: Boolean, required: true } },
    setup(probe) {
        watchEffect(() => {
            refused.value = probe.value;
        });
        return () => null;
    },
});
</script>

<template>
    <GridLayoutPrimitive.Root data-slot="grid-layout" role="group" :class="cn(tile.root(), props.class, refused && tile.refused())">
        <template #default="scope">
            <RefusedProbe :value="scope.state.dropRefused" />
            <slot v-bind="scope" />
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </GridLayoutPrimitive.Root>
</template>
