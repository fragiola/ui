import ClearTrigger from "./tags-input-clear-trigger.vue";
import Control from "./tags-input-control.vue";
import Input from "./tags-input-input.vue";
import Root from "./tags-input-root.vue";
import Tag from "./tags-input-tag.vue";
import TagInput from "./tags-input-tag-input.vue";
import TagRemove from "./tags-input-tag-remove.vue";
import TagText from "./tags-input-tag-text.vue";
import TemplateSimple from "./tags-input-template-simple.vue";

// TagsInput — a text input that turns what is typed into tags, in Vue
// (React's: ui/tags-input.tsx, spec/tags-input.md): Enter, the delimiter
// (`,`) or a paste adds the text as tags; Backspace at the start and the
// arrows reach the tags; with `editable`, Enter or a double press edits one
// in place. A form control: one hidden input per tag under `name`.
// Primitives-backed: Fragiola Primitives' TagsInput. The look composes
// `field` and `chip`; a tag is the same chip as a Combobox's.

export const TagsInput = {
    Root,
    Control,
    Input,
    Tag,
    TagText,
    TagRemove,
    TagInput,
    ClearTrigger,
    Template: { Simple: TemplateSimple },
};
