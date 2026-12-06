<script lang="ts">
import {
    SelectVirtual as SelectVirtualPrimitive,
    type SelectVirtualListSlots,
} from "@fragiola/primitives-vue/select-virtual";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { cn } from "#/lib/cn";

// List — the virtual list: its default slot (`#default="{ item, index }"`)
// renders a SelectVirtual.Item for each item in view (React's function
// child). The scroll container is the popup, as the twin's. `item-size`,
// `overscan`, `loading` and `@load-more` fall through.
//
// A render function, not a template: the primitive marks each row's root
// vnode (`aria-setsize`, `aria-posinset`, its room), so the consumer's slot
// is handed over as it is; a template's `<slot>` would wrap it in a fragment.
export default defineComponent({
    name: "SelectVirtualList",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<SelectVirtualListSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                SelectVirtualPrimitive.List,
                {
                    "data-slot": "select-list",
                    class: cn("flex flex-col", props.class),
                },
                slots,
            );
    },
});
</script>
