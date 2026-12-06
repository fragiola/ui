import Chip from "./combobox-chip.vue";
import ChipRemove from "./combobox-chip-remove.vue";
import Chips from "./combobox-chips.vue";
import Clear from "./combobox-clear.vue";
import Content from "./combobox-content.vue";
import Empty from "./combobox-empty.vue";
import Group from "./combobox-group.vue";
import GroupLabel from "./combobox-group-label.vue";
import Input from "./combobox-input.vue";
import InputGroup from "./combobox-input-group.vue";
import Item from "./combobox-item.vue";
import Label from "./combobox-label.vue";
import List from "./combobox-list.vue";
import Root from "./combobox-root.vue";
import Separator from "./combobox-separator.vue";
import Status from "./combobox-status.vue";
import Trigger from "./combobox-trigger.vue";
import Value from "./combobox-value.vue";

// Combobox — field + popup + menu, in Vue (React's: ui/combobox.tsx). It
// declares no style of its own: the input group is `field.row`, the popup
// `popup.content`, an item `menu.selectableItem` with `menu.itemIndicator`,
// the chips the chip family's (shared with the Tags Input), the buttons
// Clickable. `v-model` holds the selection (an array with `multiple`).

export const Combobox = {
    Root,
    Label,
    InputGroup,
    Input,
    Trigger,
    Clear,
    Content,
    List,
    Item,
    Group,
    GroupLabel,
    Separator,
    Empty,
    Status,
    Value,
    Chips,
    Chip,
    ChipRemove,
};
