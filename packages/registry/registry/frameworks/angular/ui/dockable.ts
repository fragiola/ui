import {
    DockableBorder,
    DockableBorderContent,
    DockableBorders,
    DockableDragGroup,
    DockableDragSource,
    DockableDropIndicator,
    DockableDropZone,
    DockableEdgeIndicator,
    DockableMaximizeTrigger,
    DockablePanel,
    DockablePanels,
    DockablePopout,
    DockablePopoutTrigger,
    DockableRoot,
    DockableRow,
    DockableSplitter,
    DockableTab,
    DockableTabClose,
    DockableTabLabel,
    DockableTabList,
    DockableTabOverflowMenu,
    DockableTabOverflowTrigger,
    DockableTabRename,
    DockableTabSet,
    DockableTabSetActions,
    DockableTabSetContent,
    DockableTabSetHeader,
} from "#/ui/dockable/parts";
import { DockableTemplateSimple } from "#/ui/dockable/templates";

// Dockable — a docking layout (tabs, splitters, drag and drop, borders,
// popout windows) from @fragiola/dockable-angular, styled by the `dock`
// family, in Angular (React's: ui/dockable.tsx). The first special
// component: a styled layer over a published package, installed with one
// command.
//
// One export, `DOCKABLE`, for a component's `imports`: the package's
// directives under the same names (`fuiDockableRoot`, `fuiDockableTabSet`…),
// each wearing its `dock` member, plus the pieces a tabset header needs that
// the package leaves to the app (TabSetHeader, TabLabel, TabClose,
// TabSetActions, MaximizeTrigger, TabOverflowMenu, TabRename). The model is
// the package's:
//
//   import { createModel } from "@fragiola/dockable-angular";
//   readonly model = createModel<Types>(json);
//
// DockableTemplateSimple (`fuiDockableTemplateSimple`) renders the whole
// layout from a model and a tab's content; the parts are there for the
// layout that outgrows it.
//
// See the parts for what each one adds, and families/dock.ts for why it
// looks the way it does.

export const DOCKABLE = [
    DockableTemplateSimple,
    DockableRoot,
    DockableRow,
    DockableSplitter,
    DockableTabSet,
    DockableTabSetHeader,
    DockableTabList,
    DockableTab,
    DockableTabLabel,
    DockableTabClose,
    DockableTabRename,
    DockableTabOverflowTrigger,
    DockableTabOverflowMenu,
    DockableTabSetActions,
    DockableMaximizeTrigger,
    DockablePopoutTrigger,
    DockableTabSetContent,
    DockablePanels,
    DockablePanel,
    DockableDropIndicator,
    DockableEdgeIndicator,
    DockableBorders,
    DockableBorder,
    DockableBorderContent,
    DockablePopout,
    DockableDragGroup,
    DockableDragSource,
    DockableDropZone,
] as const;
