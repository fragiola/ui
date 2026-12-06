import Empty from "./command-empty.vue";
import Group from "./command-group.vue";
import GroupLabel from "./command-group-label.vue";
import Input from "./command-input.vue";
import Item from "./command-item.vue";
import List from "./command-list.vue";
import Loading from "./command-loading.vue";
import Root from "./command-root.vue";
import Separator from "./command-separator.vue";
import Shortcut from "./command-shortcut.vue";
import TemplateSimple from "./command-template-simple.vue";

// Command — a command palette, in Vue (React's: ui/command.tsx): a text
// field that filters a list of actions, always shown, and runs the
// highlighted one with Enter or a press (the APG combobox with its list
// always displayed). Primitives-backed: Fragiola Primitives' Command.
//
// It composes what exists: Root a panel, Input the search row, List the
// option list, Item `menu.item`, Shortcut `menu.shortcut`, GroupLabel
// `menu.label`, Separator `menu.separator`, Empty and Loading the live
// regions in secondary text. The palette in a dialog is a composition: a
// `Dialog.Content` holding a `Command.Root` (see the example).

export type { CommandAction, CommandActionGroup } from "./command-types";

export const Command = {
    Root,
    Input,
    List,
    Group,
    GroupLabel,
    Separator,
    Item,
    Shortcut,
    Empty,
    Loading,
    Template: { Simple: TemplateSimple },
};
