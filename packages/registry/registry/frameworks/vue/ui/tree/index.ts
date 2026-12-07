import {
    Checkbox,
    DropIndicator,
    Empty,
    Group,
    Item,
    ItemContent,
    Items,
    Label,
    LiveRegion,
    LoadError,
    Loading,
    Rename,
    Retry,
    Root,
    Toggle,
    VirtualItems,
} from "./parts";
import { Template } from "./templates";

// Tree — an accessible tree view (expand and collapse, selection, the APG
// keyboard and type-ahead, drag and drop, tri-state checks, inline rename,
// async children, virtualization) from @fragiola/tree-vue, styled by the
// `tree` family, in Vue (React's: ui/tree.tsx). A special component: a
// styled layer over a published package, installed with one command.
//
// One export, `Tree`: the package's parts under the same names (Root, Items,
// Item, ItemContent, Group, Toggle, LiveRegion, and the features'
// DropIndicator and VirtualItems), each wearing its `tree` member, plus the
// pieces the package leaves to the app (Label, Checkbox, Rename, Loading,
// LoadError, Retry, Empty). The model and the features are the package's:
//
//   import { createTreeModel } from "@fragiola/tree-vue";
//   import { selection } from "@fragiola/tree-vue/selection";
//
// Tree.Template.Simple renders a whole tree from a model, with the UI of
// each feature the model has installed; the parts are there for the tree
// that outgrows it.

export const Tree = {
    Template,
    Root,
    Items,
    VirtualItems,
    Item,
    ItemContent,
    Group,
    Toggle,
    Label,
    Checkbox,
    Rename,
    Loading,
    LoadError,
    Retry,
    Empty,
    DropIndicator,
    LiveRegion,
};
