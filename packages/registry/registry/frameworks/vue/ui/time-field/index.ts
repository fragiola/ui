import { TimeField as TimeFieldPrimitive } from "@fragiola/primitives-vue/time-field";
import { segmentParts } from "#/ui/date-field";
import Root from "./time-field-root.vue";

// TimeField — a time typed in segments, in Vue (React's: ui/time-field.tsx):
// hours, minutes (`granularity="second"` adds seconds) and, on a 12-hour
// clock, the day period. Its Input and Segment are DateField's
// (`segmentParts.create`), named `time-field-*`; it goes in a `Field.Row`.
const parts = segmentParts.create(TimeFieldPrimitive, "time-field");

export const TimeField = {
    Root,
    Input: parts.Input,
    Segment: parts.Segment,
};
