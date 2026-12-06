<script lang="ts">
import {
    ListboxVirtual as ListboxVirtualPrimitive,
    type ListboxVirtualItem,
} from "@fragiola/primitives-vue/listbox-virtual";
import { defineComponent, type HTMLAttributes, h, type PropType, type SlotsType, type VNode } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Root — `menu.list`, as Listbox's. It takes `items` (`{ value, label,
// disabled? }`) and renders its default slot (`{ item }`) for each one in
// view, which holds a `ListboxVirtual.Item`. Flat, vertical, and it scrolls
// itself: give it a height (`max-h-80`). `v-model:value`, `multiple` and
// `@load-more` fall through.
//
// A render function, not a template: the primitive marks the element the
// slot returns (its place in the set, its offset), and a template's
// `<slot>` would hand it a fragment instead.
export default defineComponent({
    name: "ListboxVirtualRoot",
    props: {
        items: {
            type: Array as PropType<readonly ListboxVirtualItem[]>,
            required: true,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<{
        default?: (scope: { item: ListboxVirtualItem; index: number }) => VNode[];
        render?: (scope: Record<string, unknown>) => VNode[];
    }>,
    setup(props, { slots }) {
        return () =>
            h(
                ListboxVirtualPrimitive.Root,
                {
                    "data-slot": "listbox",
                    items: props.items,
                    class: cn(menu.list(), props.class),
                },
                slots,
            );
    },
});
</script>
