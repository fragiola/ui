import Chip from "./combobox-virtual-chip.vue";
import ChipRemove from "./combobox-virtual-chip-remove.vue";
import Chips from "./combobox-virtual-chips.vue";
import Clear from "./combobox-virtual-clear.vue";
import Content from "./combobox-virtual-content.vue";
import Empty from "./combobox-virtual-empty.vue";
import Input from "./combobox-virtual-input.vue";
import InputGroup from "./combobox-virtual-input-group.vue";
import Item from "./combobox-virtual-item.vue";
import Label from "./combobox-virtual-label.vue";
import List from "./combobox-virtual-list.vue";
import Root from "./combobox-virtual-root.vue";
import Status from "./combobox-virtual-status.vue";
import Trigger from "./combobox-virtual-trigger.vue";
import Value from "./combobox-virtual-value.vue";

// Combobox Virtual, in Vue (React's: ui/combobox-virtual.tsx): a Combobox
// over thousands of items that renders only the matching options in view
// (spec/virtual-lists.md): the ends, the highlighted option with its
// neighbours and the selected one stay rendered. It is Combobox's twin,
// part for part. The Root takes flat `items`; List's default slot renders
// each match in view as an Item.

export const ComboboxVirtual = {
    Root,
    Label,
    InputGroup,
    Input,
    Trigger,
    Clear,
    Content,
    List,
    Item,
    Empty,
    Status,
    Value,
    Chips,
    Chip,
    ChipRemove,
};
