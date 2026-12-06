<script lang="ts">
import { AutocompleteVirtual as AutocompleteVirtualPrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import { defineComponent, type HTMLAttributes, h, type PropType } from "vue";
import { cn } from "#/lib/cn";

// List — the virtual list, with the twin's List classes: a column (the
// rows' room is their margin, the gap is read), the popup its scroll
// container. Its default slot renders each match in view
// (`v-slot="{ entry }"`); `item-size`, `overscan`, `loading` and
// `@load-more` fall through to the primitive.
//
// A render function, not a template: the primitive marks the Item its slot
// returns (`aria-setsize`, `aria-posinset`, its room), and a template's
// `<slot>` would hand it a fragment instead. The slots go through as they
// are.
export default defineComponent({
    name: "AutocompleteVirtualList",
    props: {
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    setup(props, { slots }) {
        return () =>
            h(
                AutocompleteVirtualPrimitive.List,
                {
                    "data-slot": "autocomplete-list",
                    class: cn("flex flex-col gap-1", props.class),
                },
                slots,
            );
    },
});
</script>
