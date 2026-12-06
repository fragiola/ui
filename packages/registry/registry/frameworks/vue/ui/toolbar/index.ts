import Button from "./toolbar-button.vue";
import Group from "./toolbar-group.vue";
import Input from "./toolbar-input.vue";
import Link from "./toolbar-link.vue";
import Root from "./toolbar-root.vue";
import Separator from "./toolbar-separator.vue";
import ToolbarToggle from "./toolbar-toggle.vue";

// Toolbar — a row (or a column) of controls with ONE tab stop, in Vue
// (React's: ui/toolbar.tsx). Fragiola Primitives' Toolbar provides the
// behaviour (the APG toolbar, roving focus, RTL). It composes what exists
// and adds no family: a panel, small ghost Clickables, a small Toggle, a
// bare field control, groups and a `line` rule.

export const Toolbar = {
    Root,
    Button,
    Toggle: ToolbarToggle,
    Link,
    Input,
    Group,
    Separator,
};
