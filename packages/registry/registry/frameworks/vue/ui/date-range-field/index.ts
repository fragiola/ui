import { DateRangeField as DateRangeFieldPrimitive } from "@fragiola/primitives-vue/date-range-field";
import { segmentParts } from "#/ui/date-field";
import Root from "./date-range-field-root.vue";
import Separator from "./date-range-field-separator.vue";

// DateRangeField — a start and an end date typed in segments, in Vue
// (React's: ui/date-range-field.tsx). One Input per end (`range="start"` or
// `"end"`), DateField's segments, and a Separator between them, in a
// `Field.Row` that draws the box.
const parts = segmentParts.create(DateRangeFieldPrimitive, "date-range-field");

export const DateRangeField = {
    Root,
    // one end: its Input takes `range` ("start" or "end")
    Input: parts.Input,
    Segment: parts.Segment,
    Separator,
};

export const rangeFieldParts = { Separator };
