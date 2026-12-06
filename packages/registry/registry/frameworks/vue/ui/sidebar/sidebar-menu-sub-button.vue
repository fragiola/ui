<script lang="ts">
import { asProp, renderPart, stateAttributes } from "@fragiola/primitives-vue/render";
import { tv } from "tailwind-variants";
import { defineComponent, type HTMLAttributes, type PropType } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

const menuSubButton = tv({
    extend: menu.navSubItem,
    base: "min-w-0",
    variants: {
        size: { sm: "text-xs", md: "" },
    },
    defaultVariants: { size: "md" },
});

// MenuSubButton — a sub-menu's link: the family's navSubItem, an `<a>` by
// default, another element or a router link through `as` or the `#render`
// slot.
export default defineComponent({
    name: "SidebarMenuSubButton",
    inheritAttrs: false,
    props: {
        ...asProp,
        size: { type: String as PropType<"sm" | "md">, default: "md" },
        /** The current page: `data-active`, lit and weighted. */
        isActive: { type: Boolean, default: false },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    setup(props, { attrs, slots }) {
        return () => {
            const state = {
                slot: "sidebar-menu-sub-button",
                size: props.size,
                active: props.isActive,
            };
            return renderPart("a", { attrs, slots }, props.as, state, {
                ...stateAttributes(state),
                class: cn(menuSubButton({ size: props.size }), props.class),
            });
        };
    },
});
</script>
