import Clear from "./autocomplete-clear.vue";
import Content from "./autocomplete-content.vue";
import Empty from "./autocomplete-empty.vue";
import Group from "./autocomplete-group.vue";
import GroupLabel from "./autocomplete-group-label.vue";
import Input from "./autocomplete-input.vue";
import InputGroup from "./autocomplete-input-group.vue";
import Item from "./autocomplete-item.vue";
import List from "./autocomplete-list.vue";
import Root from "./autocomplete-root.vue";
import Separator from "./autocomplete-separator.vue";
import Status from "./autocomplete-status.vue";
import Trigger from "./autocomplete-trigger.vue";

// Autocomplete — a text input that suggests, in Vue (React's:
// ui/autocomplete.tsx): the value is the text typed, and the list offers
// completions to pick. Unlike a Combobox it selects nothing: picking an item
// fills the input. Fragiola Primitives' Autocomplete provides the behaviour
// (filter, limit, mode, the highlighted item, Enter, Escape). It is the
// recombination of field + popup + menu and declares no style of its own.

export const Autocomplete = {
    Root,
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
};
