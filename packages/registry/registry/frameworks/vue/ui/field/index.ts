import Addon from "./field-addon.vue";
import Body from "./field-body.vue";
import ChoiceRoot from "./field-choice-root.vue";
import Description from "./field-description.vue";
import FieldError from "./field-error.vue";
import Inset from "./field-inset.vue";
import Label from "./field-label.vue";
import Root from "./field-root.vue";
import Row from "./field-row.vue";

// Field composition, in Vue (React's: ui/field.tsx): Fragiola Primitives'
// Field (behaviour and a11y: label ↔ control, aria-invalid, validation,
// aria-describedby) with the `field` family's style. Label, Description and
// Error wear Text's parts through `as` (React's `render`). The box is Row,
// never the input (families/field.ts says why).

export const Field = {
    Root,
    ChoiceRoot,
    Label,
    Row,
    Body,
    Inset,
    Addon,
    Description,
    Error: FieldError,
};
