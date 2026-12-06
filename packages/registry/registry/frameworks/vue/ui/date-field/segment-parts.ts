// The segment parts of DateField, written once over an injected namespace
// (React's: `segmentParts` in ui/date-field.tsx): TimeField, DateRangeField,
// TimeRangeField and the typed pickers use the same Input and Segment.
//
//   Input    the segments' group, `field.segments`: the control's marker,
//            type and padding, laid out inline (the locale's order in RTL).
//            Its default slot is one segment (`{ segment }`); without it,
//            every segment renders as Segment.
//   Segment  one segment, `field.segment`: the focused one `highlighted`, a
//            placeholder and a literal secondary text.
//
// Each part declares `class` (merged with `cn()`); every other prop,
// listener, `as` and slot falls through to the primitive.

import type { DateField as DateFieldPrimitive } from "@fragiola/primitives-vue/date-field";
import {
    type Component,
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

type Segment = { index: number; type: string; placeholder: boolean };

type SlotFunction = (scope: { segment: Segment }) => unknown;

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

/** The styled Input and Segment over a namespace's parts. */
function createSegmentParts(
    N: { Input: Component; Segment: Component },
    slot: string,
    input = "input",
) {
    const Primitive = N as unknown as Pick<
        typeof DateFieldPrimitive,
        "Input" | "Segment"
    >;

    const SegmentPart = defineComponent({
        name: "SegmentPart",
        props: {
            ...classProp,
            segment: { type: Object as PropType<Segment>, required: true },
        },
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    Primitive.Segment as Component,
                    {
                        "data-slot": `${slot}-segment`,
                        segment: props.segment,
                        class: cn(
                            field.segment(),
                            props.segment.placeholder ||
                                props.segment.type === "literal"
                                ? foundation.secondary()
                                : undefined,
                            props.class,
                        ),
                    },
                    slots,
                );
        },
    });

    const Input = defineComponent({
        name: "SegmentInput",
        props: classProp,
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    Primitive.Input as Component,
                    {
                        "data-slot": `${slot}-${input}`,
                        class: cn(field.segments(), props.class),
                    },
                    {
                        ...slots,
                        default:
                            (slots.default as SlotFunction | undefined) ??
                            (({ segment }: { segment: Segment }) => [
                                h(SegmentPart, {
                                    key: segment.index,
                                    segment,
                                }),
                            ]),
                    },
                );
        },
    });

    return { Input, Segment: SegmentPart };
}

/** A field's Root: the control's area inside the row. */
function rootClass(className?: unknown): string {
    return cn(field.body(), "items-center", className as string);
}

// What the time and range fields and the typed pickers build on.
export const segmentParts = { create: createSegmentParts, rootClass };
