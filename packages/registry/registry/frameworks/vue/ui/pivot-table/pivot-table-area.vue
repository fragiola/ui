<script lang="ts">
import {
    type AreaName,
    type AreaSlots,
    PivotTable as PivotTablePrimitive,
} from "@fragiola/pivot-table-vue";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// Area — an area (`area`: `unused`, `rows`, `cols`, `values`): a dashed box
// of chips that a drag outlines. Its default slot (`v-slot="{ item }"`)
// renders each item. Name it (`aria-label`, or `aria-labelledby` its
// AreaLabel). Put its DropIndicator inside, through the `#render` slot.
//
// A render function, not a template: the package calls a stable slot again
// only for the item that changed, so the consumer's slots are handed over
// as they are (a template's `<slot>` would make them new on every render).
export default defineComponent({
    name: "PivotTableArea",
    props: {
        area: {
            type: String as PropType<AreaName>,
            required: true,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<AreaSlots>,
    setup(props, { slots }) {
        return () =>
            h(
                PivotTablePrimitive.Area,
                {
                    "data-slot": "pivot-table-area",
                    area: props.area,
                    class: cn(pivot.area(), props.class),
                },
                slots,
            );
    },
});
</script>
