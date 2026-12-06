import ClearButton from "./search-field-clear-button.vue";
import Icon from "./search-field-icon.vue";
import Input from "./search-field-input.vue";
import Root from "./search-field-root.vue";

// SearchField — a search box, in Vue (React's: ui/search-field.tsx).
// Primitives-backed: Fragiola Primitives' SearchField clears on Escape (a
// second Escape is the page's), submits on Enter and returns the focus from
// the clear button. It is no listbox: suggestions are an Autocomplete. The
// control is only its middle: it goes in a Field.Row, which draws the box.

export const SearchField = {
    Root,
    Icon,
    Input,
    ClearButton,
};
