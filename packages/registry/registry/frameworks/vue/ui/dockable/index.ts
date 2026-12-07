import {
    Border,
    BorderContent,
    Borders,
    DragGroup,
    DragSource,
    DropIndicator,
    DropZone,
    EdgeIndicator,
    MaximizeTrigger,
    Panel,
    Panels,
    Popout,
    PopoutTrigger,
    Root,
    Row,
    Splitter,
    Tab,
    TabClose,
    TabLabel,
    TabList,
    TabOverflowMenu,
    TabOverflowTrigger,
    TabRename,
    TabSet,
    TabSetActions,
    TabSetContent,
    TabSetHeader,
} from "./parts";
import { Template } from "./templates";

// Dockable, in Vue (React's: ui/dockable.tsx) — a docking layout (tabs,
// splitters, drag and drop, borders, popout windows) from
// @fragiola/dockable-vue, styled by the `dock` family.
//
// One export, `Dockable`: the package's primitives under the same names,
// each wearing its `dock` member, plus the pieces a tabset header needs that
// the package leaves to the app (TabSetHeader, TabLabel, TabClose,
// TabSetActions, MaximizeTrigger, TabOverflowMenu, TabRename). The model is
// the package's, created once and kept out of Vue's reactivity:
//
//   import { createModel } from "@fragiola/dockable-vue";
//   const model = createModel<Types>(json);
//
// Dockable.Template.Simple renders the whole layout from a model and a
// tab's content; the parts are there for the layout that outgrows it.

export const Dockable = {
    Template,
    Root,
    Row,
    Splitter,
    TabSet,
    TabSetHeader,
    TabList,
    Tab,
    TabLabel,
    TabClose,
    TabRename,
    TabOverflowTrigger,
    TabOverflowMenu,
    TabSetActions,
    MaximizeTrigger,
    PopoutTrigger,
    TabSetContent,
    Panels,
    Panel,
    DropIndicator,
    EdgeIndicator,
    Borders,
    Border,
    BorderContent,
    Popout,
    DragGroup,
    DragSource,
    DropZone,
};
