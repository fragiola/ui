<script lang="ts">
import {
    QueryBuilder as QueryBuilderPrimitive,
    type RulesSlots,
} from "@fragiola/query-builder-vue";
import {
    computed,
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Rules — a group's children (`role="list"`), one tree level in: the
// default slot renders each one (`v-slot="{ child }"`). The items get the
// `item` member, before any class given in `item` (an object of attributes,
// the package's Vue form): one object while `item` is the same, so an edit
// renders no item again (the package's rule for `item`). `node-id`, `as` and
// the `#render` slot fall through.
//
// A render function, not a template: the consumer's slots go to the
// primitive as they are, so a template's stable slot stays stable and the
// primitive calls it again only for a new child (a template's `<slot>`
// around a `v-if` `#render` would make every slot dynamic).
export default defineComponent({
    name: "QueryBuilderRules",
    props: {
        /** The attributes of every item element (`class`, `style`, `as`, …): a stable object. */
        item: {
            type: Object as PropType<Readonly<Record<string, unknown>>>,
            default: undefined,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    slots: Object as SlotsType<RulesSlots>,
    setup(props, { slots }) {
        const item = computed(() => ({
            ...props.item,
            class: cn(query.item(), props.item?.class as HTMLAttributes["class"]),
        }));
        return () =>
            h(
                QueryBuilderPrimitive.Rules,
                {
                    "data-slot": "query-builder-rules",
                    class: cn(query.rules(), props.class),
                    item: item.value,
                },
                slots,
            );
    },
});
</script>
