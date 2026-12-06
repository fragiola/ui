import Content from "./select-content.vue";
import Group from "./select-group.vue";
import Item from "./select-item.vue";
import Label from "./select-label.vue";
import Root from "./select-root.vue";
import Separator from "./select-separator.vue";
import Trigger from "./select-trigger.vue";
import Value from "./select-value.vue";

// Select, in Vue (React's: ui/select.tsx) — the recombination test: field +
// popup + menu, no style of its own. Trigger is field.row, Content
// popup.content, Item menu.selectableItem with menu.itemIndicator.

export const Select = {
    Root,
    Trigger,
    Value,
    Content,
    Item,
    Group,
    Label,
    Separator,
};
