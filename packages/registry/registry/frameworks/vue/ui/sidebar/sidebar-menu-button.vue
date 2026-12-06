<script lang="ts">
import { asProp, renderPart, stateAttributes } from "@fragiola/primitives-vue/render";
import { tv } from "tailwind-variants";
import {
    computed,
    defineComponent,
    type HTMLAttributes,
    h,
    inject,
    mergeProps,
    type PropType,
    shallowRef,
} from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";
import { Tooltip } from "#/ui/tooltip";
import { SidebarRootKey, useSidebar } from "./sidebar-provider.vue";

// MenuButton — `menu.navItem` plus the two axes shadcn's button has. They
// are component axes (as Clickable's are), not family variants: `size` is
// measure, `variant` is fill strategy, neither is colour. The button makes
// room at its end when its item holds an action or a badge, and squares
// itself in icon mode.
const menuButton = tv({
    extend: menu.navItem,
    base: `
        peer/menu-button
        group-has-[[data-slot=sidebar-menu-action]]/menu-item:pe-8
        group-has-[[data-slot=sidebar-menu-badge]]/menu-item:pe-8
        group-data-[collapsible=icon]/sidebar:size-8
        group-data-[collapsible=icon]/sidebar:px-2
    `,
    variants: {
        variant: {
            ghost: "",
            outline: "border border-palette-line",
        },
        size: {
            sm: "h-7 text-xs",
            md: "",
            lg: "h-12 group-data-[collapsible=icon]/sidebar:px-0",
        },
    },
    defaultVariants: { variant: "ghost", size: "md" },
});

// It takes `as` and the `#render` slot (React's `render`); with `tooltip`
// it is a Tooltip's trigger, the label shown beside the icon while an
// icon-mode sidebar is collapsed (a string, or Tooltip.Content's props with
// the text as `children`). The element is what a part that wears it through
// `as` (a menu's or a collapsible's trigger) reads, tooltip or not.
export default defineComponent({
    name: "SidebarMenuButton",
    inheritAttrs: false,
    props: {
        ...asProp,
        /** The current page: `data-active`, lit and weighted. */
        isActive: { type: Boolean, default: false },
        variant: {
            type: String as PropType<"ghost" | "outline">,
            default: undefined,
        },
        size: { type: String as PropType<"sm" | "md" | "lg">, default: "md" },
        tooltip: {
            type: [String, Object] as PropType<
                string | ({ children?: string } & Record<string, unknown>)
            >,
            default: undefined,
        },
        class: {
            type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
            required: false,
        },
    },
    setup(props, { attrs, slots, expose }) {
        const { isMobile, state } = useSidebar();
        const root = inject(SidebarRootKey, null);
        const element = shallowRef<unknown>(null);
        expose({
            $el: computed(() => {
                const value = element.value as { $el?: unknown } | null;
                return value instanceof Element ? value : (value?.$el ?? null);
            }),
        });
        return () => {
            const partState = {
                slot: "sidebar-menu-button",
                size: props.size,
                active: props.isActive,
            };
            const internal = {
                ...stateAttributes(partState),
                class: cn(
                    menuButton({ variant: props.variant, size: props.size }),
                    props.class,
                ),
                ref: element,
            };
            if (!props.tooltip) {
                return renderPart(
                    "button",
                    { attrs, slots },
                    props.as,
                    partState,
                    internal,
                );
            }
            const { children: text, ...content } =
                typeof props.tooltip === "string"
                    ? { children: props.tooltip }
                    : props.tooltip;
            return h(
                Tooltip.Root,
                {
                    disabled:
                        root?.collapsible.value !== "icon" ||
                        state.value !== "collapsed" ||
                        isMobile.value,
                },
                {
                    default: () => [
                        h(
                            Tooltip.Trigger,
                            mergeProps(internal, attrs, { as: props.as }),
                            slots,
                        ),
                        h(
                            Tooltip.Content,
                            { side: "inline-end", align: "center", ...content },
                            { default: () => text },
                        ),
                    ],
                },
            );
        };
    },
});
</script>
