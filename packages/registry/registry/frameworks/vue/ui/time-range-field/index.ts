import { TimeRangeField as TimeRangeFieldPrimitive } from "@fragiola/primitives-vue/time-range-field";
import { segmentParts } from "#/ui/date-field";
import { rangeFieldParts } from "#/ui/date-range-field";
import Root from "./time-range-field-root.vue";

// TimeRangeField — a start and an end time typed in segments, in Vue
// (React's: ui/time-range-field.tsx): DateRangeField's Input, Segment and
// Separator over the time namespace.
const parts = segmentParts.create(TimeRangeFieldPrimitive, "time-range-field");

export const TimeRangeField = {
    Root,
    // one end: its Input takes `range` ("start" or "end")
    Input: parts.Input,
    Segment: parts.Segment,
    Separator: rangeFieldParts.Separator,
};
