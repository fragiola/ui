import { Command } from "#/ui/command";
import List from "./command-virtual-list.vue";

// Command Virtual, in Vue (React's: ui/command-virtual.tsx): a Command
// palette over thousands of actions that renders only the matching ones in
// view. The highlighted action, its neighbours, the best match and the ends
// stay rendered, so the keys behave as with every action rendered. Every
// part but the List is Command's.

export type { CommandEntry } from "@fragiola/primitives-vue/command";

// Command's parts but its template, which renders the plain List.
const { Template: _template, ...parts } = Command;

export const CommandVirtual = {
    ...parts,
    List,
};
