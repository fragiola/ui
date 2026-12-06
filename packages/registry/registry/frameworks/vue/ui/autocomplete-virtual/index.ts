import Clear from "./autocomplete-virtual-clear.vue";
import Content from "./autocomplete-virtual-content.vue";
import Empty from "./autocomplete-virtual-empty.vue";
import Input from "./autocomplete-virtual-input.vue";
import InputGroup from "./autocomplete-virtual-input-group.vue";
import Item from "./autocomplete-virtual-item.vue";
import List from "./autocomplete-virtual-list.vue";
import Root from "./autocomplete-virtual-root.vue";
import Status from "./autocomplete-virtual-status.vue";
import Trigger from "./autocomplete-virtual-trigger.vue";

// Autocomplete Virtual, in Vue (React's: ui/autocomplete-virtual.tsx): an
// Autocomplete over thousands of items that renders only the matches in
// view (spec/virtual-lists.md), the highlighted one with its neighbours and
// both ends kept rendered. It is Autocomplete's twin, part for part, with
// the same family members in the same places. The Root takes flat `items`;
// List's default slot renders each match in view as an Item.

export const AutocompleteVirtual = {
    Root,
    InputGroup,
    Input,
    Trigger,
    Clear,
    Content,
    List,
    Item,
    Empty,
    Status,
};
