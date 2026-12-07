import {
    TreeCheckbox,
    TreeDropIndicator,
    TreeEmpty,
    TreeGroup,
    TreeItem,
    TreeItemContent,
    TreeItems,
    TreeLabel,
    TreeLiveRegion,
    TreeLoadError,
    TreeLoading,
    TreeRename,
    TreeRetry,
    TreeRoot,
    TreeToggle,
    TreeVirtualItems,
} from "#/ui/tree/parts";
import { TreeTemplateSimple } from "#/ui/tree/templates";

// Tree — an accessible tree view (expand and collapse, selection, the APG
// keyboard and type-ahead, drag and drop, tri-state checks, inline rename,
// async children, virtualization) from @fragiola/tree-angular, styled by
// the `tree` family, in Angular (React's: ui/tree.tsx). A special component:
// a styled layer over a published package, installed with one command.
//
// One export, `TREE`, for a component's `imports`: the package's directives
// under the same names, prefixed (TreeRoot `[fuiTreeRoot]`, TreeItems,
// TreeItem, TreeItemContent, TreeGroup, TreeToggle, TreeLiveRegion, and the
// features' TreeDropIndicator and TreeVirtualItems), each wearing its `tree`
// member, plus the pieces the package leaves to the app (TreeLabel,
// TreeCheckbox, TreeRename, TreeLoading, TreeLoadError, TreeRetry,
// TreeEmpty). The model and the features are the package's:
//
//   import { createTreeModel } from "@fragiola/tree-angular";
//   import { selection } from "@fragiola/tree-angular/selection";
//
// TreeTemplateSimple (React's Tree.Template.Simple) renders a whole tree
// from a model, with the UI of each feature the model has installed; the
// parts are there for the tree that outgrows it.
//
// See the parts for what each one adds, and families/tree.ts for why it
// looks the way it does.

export const TREE = [
    TreeTemplateSimple,
    TreeRoot,
    TreeItems,
    TreeVirtualItems,
    TreeItem,
    TreeItemContent,
    TreeGroup,
    TreeToggle,
    TreeLabel,
    TreeCheckbox,
    TreeRename,
    TreeLoading,
    TreeLoadError,
    TreeRetry,
    TreeEmpty,
    TreeDropIndicator,
    TreeLiveRegion,
] as const;
