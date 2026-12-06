<script lang="ts">
import type { CommandEntry } from "@fragiola/primitives-vue/command";
import { CommandVirtual as CommandVirtualPrimitive } from "@fragiola/primitives-vue/command-virtual";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType, type VNode } from "vue";
import { cn } from "#/lib/cn";

// List — Command.List's classes over Fragiola Primitives' virtual list: it
// filters `items` (`{ value, keywords?, disabled? }` and anything of the
// app's) with the Root's text, and renders its default slot (`{ entry }`) for
// each match in view, which holds a `CommandVirtual.Item`. A virtual list is
// flat: no groups. It scrolls itself (`max-h-80`).
//
// A render function, not a template: the primitive marks the element the
// slot returns (its place in the set, its offset), and a template's
// `<slot>` would hand it a fragment instead.
export default defineComponent({
    name: "CommandVirtualList",
    props: {
        items: {
            type: Array as PropType<readonly CommandEntry[]>,
            required: true,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<{
        default?: (scope: { entry: never; index: number }) => VNode[];
        render?: (scope: Record<string, unknown>) => VNode[];
    }>,
    setup(props, { slots }) {
        return () =>
            h(
                CommandVirtualPrimitive.List,
                {
                    "data-slot": "command-list",
                    items: props.items,
                    class: cn(
                        "flex max-h-80 scroll-py-2 flex-col overflow-x-hidden overflow-y-auto p-2 outline-none",
                        props.class,
                    ),
                },
                slots,
            );
    },
});
</script>
