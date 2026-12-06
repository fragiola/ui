import Label from "./tag-group-label.vue";
import List from "./tag-group-list.vue";
import RemoveButton from "./tag-group-remove-button.vue";
import Root from "./tag-group-root.vue";
import Tag from "./tag-group-tag.vue";
import TagCell from "./tag-group-tag-cell.vue";
import TemplateSimple from "./tag-group-template-simple.vue";

// TagGroup — a focusable group of tags that stays on the page: labels,
// categories, filters, in Vue (React's: ui/tag-group.tsx, spec/tag-group.md).
// One tab stop, the arrows (swapped in RTL), Home and End move through the
// tags; with `selection-mode`, Space, Enter or a press selects or toggles;
// with a `@remove` listener, Delete, Backspace or a tag's RemoveButton asks
// the app to remove it. Primitives-backed: Fragiola Primitives' TagGroup.
// The look is the `chip` family's, the chip a Combobox and a Tags Input show.

export const TagGroup = {
    Root,
    Label,
    List,
    Tag,
    TagCell,
    RemoveButton,
    Template: { Simple: TemplateSimple },
};
