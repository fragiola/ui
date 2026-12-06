// Layer parts factory, in Vue (React's: families/layer/parts.tsx, which says
// why it is a factory and why the drawer is not built from it):
// `createLayerParts(P)` takes a Fragiola Primitives overlay namespace (Dialog
// or AlertDialog) and returns the styled parts that compose `layer`, Text and
// Clickable, so dialog and alert-dialog share them.
//
// Each part declares `class` (merged with `cn()`); every other prop,
// listener, `as` and slot (`#render` included) falls through to the
// primitive. Title and Description wear Text's parts, Close and the
// content's close affordance Clickable.Button, through `as` or the `#render`
// slot (React's `render`): the primitive's a11y wiring stays on the element.

import type { Dialog as DialogPrimitive } from "@fragiola/primitives-vue/dialog";
import { XIcon } from "@lucide/vue";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    mergeProps,
    type PropType,
    type SlotsType,
    type VNode,
} from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Structural type of the namespace: only the parts the factory consumes.
// Root and Trigger differ between Dialog and AlertDialog and stay in the
// specific component.
type LayerNamespace = Pick<
    typeof DialogPrimitive,
    | "Portal"
    | "Backdrop"
    | "Popup"
    | "Title"
    | "Description"
    | "Close"
    | "Viewport"
>;

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

type SlotFunction = (scope?: unknown) => unknown;

/** A plain `div` part of the layer: its data-slot and one member's classes. */
function region(
    name: string,
    marks: { "data-slot": string },
    classes: () => string,
) {
    return defineComponent({
        name,
        props: classProp,
        setup(props, { slots }) {
            return () =>
                h(
                    "div",
                    { ...marks, class: cn(classes(), props.class) },
                    slots.default?.(),
                );
        },
    });
}

export type LayerParts = ReturnType<typeof createLayerParts>;

export function createLayerParts(P: LayerNamespace) {
    const Backdrop = defineComponent({
        name: "LayerBackdrop",
        props: classProp,
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    P.Backdrop,
                    {
                        "data-slot": "layer-backdrop",
                        class: cn(layer.backdrop(), props.class),
                    },
                    slots,
                );
        },
    });

    const Content = defineComponent({
        name: "LayerContent",
        props: {
            ...classProp,
            /** Whether to render the close affordance. alert-dialog sets it to false. */
            showClose: { type: Boolean, default: true },
        },
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    P.Popup,
                    {
                        "data-slot": "layer-content",
                        class: cn(
                            layer.panel(),
                            // The centred layer's motion: the family fades,
                            // the dialog adds a small scale so it settles
                            // into place rather than blinking on.
                            "duration-200 data-starting-style:scale-95 data-ending-style:scale-95",
                            props.class,
                        ),
                    },
                    {
                        ...slots,
                        default: (scope: unknown) => [
                            props.showClose
                                ? h(
                                      P.Close,
                                      {
                                          as: Clickable.Button,
                                          variant: "icon",
                                          shape: "square",
                                          size: "sm",
                                          "aria-label": "Close",
                                          class: "absolute top-4 end-4",
                                      },
                                      { default: () => [h(XIcon)] },
                                  )
                                : null,
                            (slots.default as SlotFunction | undefined)?.(
                                scope,
                            ),
                        ],
                    },
                );
        },
    });

    const Header = region("LayerHeader", { "data-slot": "layer-header" }, () =>
        layer.header(),
    );

    const Body = region("LayerBody", { "data-slot": "layer-body" }, () =>
        layer.body(),
    );

    const Footer = region("LayerFooter", { "data-slot": "layer-footer" }, () =>
        layer.footer(),
    );

    // Title wears Text.Heading at the h2 level: the heading brings the
    // typography, layer.title only the palette. The primitive's id (for
    // aria-labelledby) stays on the element: `#render` binds its props.
    const Title = defineComponent({
        name: "LayerTitle",
        props: classProp,
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    P.Title,
                    {
                        "data-slot": "layer-title",
                        class: cn(layer.title(), props.class),
                    },
                    {
                        render: (scope: {
                            props: Record<string, unknown>;
                            children: VNode;
                        }) =>
                            h(
                                Text.Heading,
                                mergeProps(scope.props, { as: "h2" }),
                                { default: () => [scope.children] },
                            ),
                        ...slots,
                    },
                );
        },
    });

    const Description = defineComponent({
        name: "LayerDescription",
        props: classProp,
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    P.Description,
                    {
                        "data-slot": "layer-description",
                        as: Text.Paragraph,
                        class: cn(layer.description(), props.class),
                    },
                    slots,
                );
        },
    });

    // Close wears Clickable.Button (ghost, small). The consumer's class
    // falls through to the button, which merges it, and so do its
    // `variant` and `size`, each replacing its default: React's
    // `render={<Clickable.Button variant="outline" />}` is
    // `variant="outline" size="md"` here.
    const Close = defineComponent({
        name: "LayerClose",
        slots: anySlots,
        setup(_, { slots }) {
            return () =>
                h(
                    P.Close,
                    {
                        "data-slot": "layer-close",
                        as: Clickable.Button,
                        variant: "ghost",
                        size: "sm",
                    },
                    slots,
                );
        },
    });

    return {
        Backdrop,
        Content,
        Header,
        Body,
        Footer,
        Title,
        Description,
        Close,
    };
}
