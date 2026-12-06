import {
    DatePickerInput as DatePickerInputPrimitive,
    DatePicker as DatePickerPrimitive,
} from "@fragiola/primitives-vue/date-picker-input";
import { CalendarIcon } from "@lucide/vue";
import {
    defineComponent,
    type HTMLAttributes,
    h,
    type PropType,
    type SlotsType,
} from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { segmentParts } from "#/ui/date-field";
import { pickerParts } from "#/ui/date-picker";

// DatePickerInput — a date picker typed into segments, in Vue (React's:
// ui/date-picker-input.tsx): the reader types the date into a DateField's
// segments, or opens the calendar with the trigger. Typing sets the value
// once the entry is complete and valid (else the value is `null` and the
// segments show `data-invalid`); the calendar fills the segments. One value,
// one form input, as the DatePicker's.
//
// The control is only its middle (rule 3): it goes in a `Field.Row`.
//   Root      the picker's and the segments' state (`v-model:value`), no element
//   Segments  the typed date, DateField's Input (`field.segments`)
//   Segment   DateField's Segment
//   Trigger   a small ghost icon button pushed to the row's inline end,
//             opening the popup; named "Choose date" unless given a name
//   Content   the DatePicker's popup, aligned to the trigger's end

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
        Input: DatePickerInputPrimitive.Segments,
        Segment: DatePickerInputPrimitive.Segment,
    },
    "date-picker-input",
    "segments",
);

const parts = pickerParts.create(DatePickerPrimitive, "date-picker-input");

/** The typed pickers' trigger: an icon button inside the row. */
function inputTriggerClass(className: unknown): string {
    return cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        foundation.secondary(),
        "ms-auto me-0.5 shrink-0 self-center",
        className as string,
    );
}

const DatePickerInputTrigger = defineComponent({
    name: "DatePickerInputTrigger",
    props: classProp,
    slots: anySlots,
    setup(props, { slots }) {
        return () =>
            h(
                DatePickerPrimitive.Trigger,
                {
                    "data-slot": "date-picker-input-trigger",
                    "aria-label": "Choose date",
                    class: inputTriggerClass(props.class),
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

const DatePickerInputContent = defineComponent({
    name: "DatePickerInputContent",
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

export const DatePickerInput = {
    Root: DatePickerInputPrimitive.Root,
    Segments: segments.Input,
    Segment: segments.Segment,
    Trigger: DatePickerInputTrigger,
    Content: DatePickerInputContent,
};

// The typed range picker's trigger, in one export.
export const typedPickerParts = { inputTriggerClass };
