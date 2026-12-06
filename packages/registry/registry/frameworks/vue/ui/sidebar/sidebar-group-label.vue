<script lang="ts">
import { asProp, renderPart, stateAttributes } from "@fragiola/primitives-vue/render";
import { defineComponent, type HTMLAttributes, type PropType } from "vue";
import { foundation } from "#/families/foundation";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// GroupLabel — the menu family's label. It takes `as` and the `#render`
// slot (React's `render`) because a collapsible group makes it the
// trigger. In icon mode it folds up and fades rather than vanishing, so the
// icons below slide into place. Its data-slot is its state's `slot`, as
// React's useRender writes it.
export default defineComponent({
    name: "SidebarGroupLabel",
    inheritAttrs: false,
    props: {
        ...asProp,
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    setup(props, { attrs, slots }) {
        return () => {
            const state = { slot: "sidebar-group-label" };
            return renderPart("div", { attrs, slots }, props.as, state, {
                ...stateAttributes(state),
                class: cn(
                    menu.label(),
                    foundation.focusInset(),
                    "flex h-8 shrink-0 items-center gap-2 rounded-md",
                    "[&>svg]:size-icon [&>svg]:shrink-0",
                    "transition-[margin,opacity] duration-200 ease-linear motion-reduce:transition-none",
                    "group-data-[collapsible=icon]/sidebar:-mt-8 group-data-[collapsible=icon]/sidebar:opacity-0",
                    props.class,
                ),
            });
        };
    },
});
</script>
