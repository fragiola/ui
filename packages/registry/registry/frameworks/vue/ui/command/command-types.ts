import type { Component } from "vue";

/** An action of `Command.Template.Simple`. */
export type CommandAction = {
    /** What the filter scores, and the action's identity. */
    value: string;
    /** What the row shows (default: the value). */
    label?: string;
    /** An icon component, rendered before the label. */
    icon?: Component;
    /** The keyboard hint at the row's end (`⌘K`). */
    shortcut?: string;
    keywords?: readonly string[];
    disabled?: boolean;
    onSelect?: (value: string) => void;
};

/** A group of `Command.Template.Simple`. */
export type CommandActionGroup = {
    label: string;
    actions: readonly CommandAction[];
};
