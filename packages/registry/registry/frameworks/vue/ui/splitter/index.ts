import { Grip, Group, Panel, Separator } from "./parts";
import { Template } from "./templates";

// Splitter — resizable split views (pointer and keyboard resizing, nested
// groups, collapsible panels, size constraints in any unit, RTL) from
// @fragiola/splitter-vue, styled by the `split` family, in Vue (React's:
// ui/splitter.tsx). A special component: a styled layer over a published
// package, installed with one command.
//
// One export, `Splitter`: the package's three primitives under the same
// names, each wearing its `split` member, plus the Grip a separator shows.
// The model, when code drives the layout, is the package's:
//
//   import { useSplitterRef } from "@fragiola/splitter-vue";
//
// Splitter.Template.Simple puts a separator with a grip between the panels
// it is given; the parts are there for the layout that outgrows it.

export const Splitter = {
    Template,
    Group,
    Panel,
    Separator,
    Grip,
};
