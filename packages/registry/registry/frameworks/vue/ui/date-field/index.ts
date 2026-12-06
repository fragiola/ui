import { DateField as DateFieldPrimitive } from "@fragiola/primitives-vue/date-field";
import Root from "./date-field-root.vue";
import { segmentParts } from "./segment-parts";

// DateField — a date typed in segments, in Vue (React's: ui/date-field.tsx,
// spec/date-field.md): each segment is a spinbutton the digits fill, the
// arrows step, Backspace erases. Primitives-backed: Base UI has no date
// field. The control is only its middle (rule 3): it goes in a `Field.Row`,
// which draws the box, the height and the focus ring.
const parts = segmentParts.create(DateFieldPrimitive, "date-field");

export const DateField = {
    Root,
    Input: parts.Input,
    Segment: parts.Segment,
};

export { segmentParts };
