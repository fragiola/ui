import {
    DateRangePickerInput as DateRangePickerInputPrimitive,
    DateRangePicker as DateRangePickerPrimitive,
} from "@fragiola/primitives-vue/date-range-picker-input";
import { CalendarIcon } from "@lucide/vue";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { segmentParts } from "#/ui/date-field";
import { pickerParts } from "#/ui/date-picker";
import { typedPickerParts } from "#/ui/date-picker-input";
import { rangeFieldParts } from "#/ui/date-range-field";

// DateRangePickerInput — a date range picker typed into two ends' segments,
// in Vue (React's: ui/date-range-picker-input.tsx): each end is a Segments
// group (`range="start"` / `"end"`, each named by the consumer), one sequence
// across both, as the DateRangeField's; the trigger opens a bound
// RangeCalendar, whose choice fills both ends. Its parts are the
// DatePickerInput's and the DateRangeField's Separator; it goes in a
// `Field.Row`.

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

const segments = segmentParts.create(
    {
        Input: DateRangePickerInputPrimitive.Segments,
        Segment: DateRangePickerInputPrimitive.Segment,
    },
    "date-range-picker-input",
    "segments",
);

const parts = pickerParts.create(
    DateRangePickerPrimitive,
    "date-range-picker-input",
);

const DateRangePickerInputTrigger = defineComponent({
    name: "DateRangePickerInputTrigger",
    props: classProp,
    slots: anySlots,
    setup(props, { slots }) {
        return () =>
            h(
                DateRangePickerPrimitive.Trigger,
                {
                    "data-slot": "date-range-picker-input-trigger",
                    "aria-label": "Choose dates",
                    class: typedPickerParts.inputTriggerClass(props.class),
                },
                {
                    ...slots,
                    default:
                        slots.default ??
                        (() => [h(CalendarIcon, { "aria-hidden": "true" })]),
                },
            );
    },
});

const DateRangePickerInputContent = defineComponent({
    name: "DateRangePickerInputContent",
    props: {
        align: {
            type: String as PropType<"start" | "center" | "end">,
            default: "end",
        },
    },
    slots: anySlots,
    setup(props, { slots }) {
        return () => h(parts.Content, { align: props.align }, slots);
    },
});

export const DateRangePickerInput = {
    Root: DateRangePickerInputPrimitive.Root,
    // one end: its Segments take `range` ("start" or "end")
    Segments: segments.Input,
    Segment: segments.Segment,
    Separator: rangeFieldParts.Separator,
    Trigger: DateRangePickerInputTrigger,
    Content: DateRangePickerInputContent,
};
