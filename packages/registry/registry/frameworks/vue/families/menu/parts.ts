// Menu parts factory, in Vue (React's: families/menu/parts.tsx, which says
// why it is a factory): `createMenuParts(P)` takes a Fragiola Primitives menu
// namespace (Menu or ContextMenu) and returns the styled parts, so
// dropdown-menu, context-menu and menubar share them without being pinned to
// Menu's namespace.
//
// Each part is a component with a declared `class` (merged with `cn()`) and
// `inset`; every other prop, `v-model` (`v-model:checked`, `v-model` on a
// RadioGroup), listener, `as` and slot (`#render` included) falls through to
// the primitive. A data-slot given by the consumer wins over the part's, as
// React's spread does (dropdown-menu's `dropdown-menu-content`).

import type { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import { CheckIcon, ChevronRightIcon } from "@lucide/vue";
import {
    type Component,
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { menu } from "#/families/menu";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Structural type of the namespace: only the parts the factory consumes.
// Root and Trigger differ between Menu and ContextMenu and stay in the
// specific component.
type MenuNamespace = Pick<
    typeof MenuPrimitive,
    | "Item"
    | "CheckboxItem"
    | "CheckboxItemIndicator"
    | "RadioGroup"
    | "RadioItem"
    | "RadioItemIndicator"
    | "Group"
    | "GroupLabel"
    | "Separator"
    | "SubmenuRoot"
    | "SubmenuTrigger"
    | "Portal"
    | "Positioner"
    | "Popup"
>;

type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
type Align = "start" | "center" | "end";

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};
const insetProp = { inset: { type: Boolean, default: false } };
const placementProps = {
    align: { type: String as PropType<Align>, default: undefined },
    alignOffset: { type: Number, default: undefined },
    side: { type: String as PropType<Side>, default: undefined },
    sideOffset: { type: Number, default: undefined },
};

// `data-inset` as React writes it: present only when set.
const inset = (value: boolean) => (value ? "true" : undefined);

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

/** A part that renders `primitive` with its data-slot and one member's classes. */
function styled(
    name: string,
    primitive: Component,
    marks: { "data-slot": string },
    classes: () => string,
) {
    return defineComponent({
        name,
        props: { ...classProp, ...insetProp },
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    primitive,
                    {
                        ...marks,
                        "data-inset": inset(props.inset),
                        class: cn(classes(), props.class),
                    },
                    slots,
                );
        },
    });
}

export type MenuParts = ReturnType<typeof createMenuParts>;

export function createMenuParts(P: MenuNamespace) {
    const Item = styled("MenuItem", P.Item, { "data-slot": "menu-item" }, () =>
        menu.item(),
    );

    const SelectableItem = styled(
        "MenuSelectableItem",
        P.Item,
        { "data-slot": "menu-item" },
        () => menu.selectableItem(),
    );

    const Label = styled(
        "MenuLabel",
        P.GroupLabel,
        { "data-slot": "menu-label" },
        () => menu.label(),
    );

    const Separator = defineComponent({
        name: "MenuSeparator",
        props: classProp,
        setup(props, { slots }) {
            return () =>
                h(
                    P.Separator,
                    {
                        "data-slot": "menu-separator",
                        class: cn(menu.separator(), props.class),
                    },
                    slots,
                );
        },
    });

    const Group = defineComponent({
        name: "MenuGroup",
        slots: anySlots,
        setup(_, { slots }) {
            return () => h(P.Group, { "data-slot": "menu-group" }, slots);
        },
    });

    const Shortcut = defineComponent({
        name: "MenuShortcut",
        props: classProp,
        setup(props, { slots }) {
            return () =>
                h(
                    "span",
                    {
                        "data-slot": "menu-shortcut",
                        class: cn(menu.shortcut(), props.class),
                    },
                    slots.default?.(),
                );
        },
    });

    /** A checkable item: the check on the end side, then the content. */
    function checkable(
        name: string,
        primitive: Component,
        indicator: Component,
    ) {
        return defineComponent({
            name,
            props: { ...classProp, ...insetProp },
            slots: anySlots,
            setup(props, { slots }) {
                return () =>
                    h(
                        primitive,
                        {
                            "data-slot": "menu-item",
                            "data-inset": inset(props.inset),
                            class: cn(menu.selectableItem(), props.class),
                        },
                        {
                            ...slots,
                            default: (scope: unknown) => [
                                h(
                                    "span",
                                    {
                                        class: menu.itemIndicator(),
                                        "data-slot": "menu-item-indicator",
                                    },
                                    [
                                        h(indicator, null, {
                                            default: () => [h(CheckIcon)],
                                        }),
                                    ],
                                ),
                                (
                                    slots.default as
                                        | ((scope: unknown) => unknown)
                                        | undefined
                                )?.(scope),
                            ],
                        },
                    );
            },
        });
    }

    const CheckboxItem = checkable(
        "MenuCheckboxItem",
        P.CheckboxItem,
        P.CheckboxItemIndicator,
    );

    const RadioGroup = defineComponent({
        name: "MenuRadioGroup",
        slots: anySlots,
        setup(_, { slots }) {
            return () =>
                h(P.RadioGroup, { "data-slot": "menu-radio-group" }, slots);
        },
    });

    const RadioItem = checkable(
        "MenuRadioItem",
        P.RadioItem,
        P.RadioItemIndicator,
    );

    const SubTrigger = defineComponent({
        name: "MenuSubTrigger",
        props: { ...classProp, ...insetProp },
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    P.SubmenuTrigger,
                    {
                        "data-slot": "menu-sub-trigger",
                        "data-inset": inset(props.inset),
                        class: cn(menu.subTrigger(), props.class),
                    },
                    {
                        ...slots,
                        default: (scope: unknown) => [
                            (
                                slots.default as
                                    | ((scope: unknown) => unknown)
                                    | undefined
                            )?.(scope),
                            h(ChevronRightIcon, {
                                class: "ms-auto rtl:rotate-180",
                            }),
                        ],
                    },
                );
        },
    });

    // Content: portal, positioner, popup. The consumer's attributes (its
    // listeners, a data-slot of its own) land on the popup, the part it
    // styles, not on the portal.
    const Content = defineComponent({
        name: "MenuContent",
        inheritAttrs: false,
        props: { ...classProp, ...placementProps },
        slots: anySlots,
        setup(props, { attrs, slots }) {
            return () =>
                h(P.Portal, null, {
                    default: () => [
                        h(
                            P.Positioner,
                            {
                                ...POSITIONER_DEFAULTS,
                                class: "isolate z-50 outline-none",
                                align: props.align,
                                alignOffset: props.alignOffset,
                                side: props.side,
                                sideOffset: props.sideOffset,
                            },
                            {
                                default: () => [
                                    h(
                                        P.Popup,
                                        {
                                            "data-slot": "menu-content",
                                            ...attrs,
                                            class: cn(
                                                popup.content(),
                                                props.class,
                                            ),
                                        },
                                        slots,
                                    ),
                                ],
                            },
                        ),
                    ],
                });
        },
    });

    const SubContent = defineComponent({
        name: "MenuSubContent",
        inheritAttrs: false,
        props: {
            ...classProp,
            ...placementProps,
            side: { type: String as PropType<Side>, default: "inline-end" },
        },
        slots: anySlots,
        setup(props, { attrs, slots }) {
            return () =>
                h(
                    Content,
                    {
                        "data-slot": "menu-sub-content",
                        ...attrs,
                        class: props.class,
                        align: props.align,
                        alignOffset: props.alignOffset,
                        side: props.side,
                        sideOffset: props.sideOffset,
                    },
                    slots,
                );
        },
    });

    return {
        // Sub is the primitive's SubmenuRoot, unstyled: it only groups.
        Sub: P.SubmenuRoot,
        Item,
        SelectableItem,
        Label,
        Separator,
        Group,
        Shortcut,
        CheckboxItem,
        RadioGroup,
        RadioItem,
        SubTrigger,
        SubContent,
        Content,
    };
}
