import Area from "./editable-area.vue";
import CancelTrigger from "./editable-cancel-trigger.vue";
import EditTrigger from "./editable-edit-trigger.vue";
import Input from "./editable-input.vue";
import Preview from "./editable-preview.vue";
import Root from "./editable-root.vue";
import SubmitTrigger from "./editable-submit-trigger.vue";
import TemplateSimple from "./editable-template-simple.vue";

// Editable — a text that turns into a field to edit it in place, in Vue
// (React's: ui/editable.tsx, which lists the keys and the parts).
// Primitives-backed: Fragiola Primitives' Editable starts, commits and
// reverts the edit and returns the focus. The look is the field's: the Area
// is the box, stroked only while editing.

export const Editable = {
    Root,
    Area,
    Preview,
    Input,
    EditTrigger,
    SubmitTrigger,
    CancelTrigger,
    Template: { Simple: TemplateSimple },
};
