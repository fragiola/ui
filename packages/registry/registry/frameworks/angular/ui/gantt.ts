import {
    GanttLinksItemDirective,
    GanttRowsItemDirective,
    GanttScaleItemDirective,
    GanttScaleRowItemDirective,
} from "@fragiola/gantt-angular";
import {
    GanttDragPreview,
    GanttProgressHandle,
    GanttResizeHandle,
} from "#/ui/gantt/features/bar-drag";
import { GanttBaseline } from "#/ui/gantt/features/baselines";
import { GanttLinkHandle, GanttLinkPreview } from "#/ui/gantt/features/linking";
import { GanttDropIndicator } from "#/ui/gantt/features/reorder";
import { GanttZoomControl } from "#/ui/gantt/features/zoom";
import {
    GanttListHeader,
    GanttListSpacer,
    GanttTaskName,
} from "#/ui/gantt/layout";
import {
    GanttBar,
    GanttCell,
    GanttLink,
    GanttLinks,
    GanttProgress,
    GanttRoot,
    GanttRow,
    GanttRows,
    GanttScale,
    GanttScaleCell,
    GanttScaleRow,
    GanttTimelineCell,
    GanttToggle,
} from "#/ui/gantt/parts";
import { GanttTemplateSimple } from "#/ui/gantt/templates";

// Gantt — an accessible Gantt chart, in Angular (React's: ui/gantt.tsx,
// which says what it is and how it is built), from @fragiola/gantt-angular,
// styled by the `timeline` family. A special component: a styled layer over
// a published package, installed with one command.
//
// One export, GANTT, for a component's `imports`: the package's parts
// under React's names (GanttRoot, GanttScale, GanttScaleRow,
// GanttScaleCell, GanttRows, GanttRow, GanttCell, GanttToggle,
// GanttTimelineCell, GanttBar, GanttProgress, GanttLinks, GanttLink) and
// its feature entries' (GanttResizeHandle, GanttProgressHandle and
// GanttDragPreview from `/drag`, GanttLinkHandle and GanttLinkPreview from
// `/linking`, GanttBaseline from `/baselines`, GanttDropIndicator from
// `/reorder`), each wearing its `timeline` member, plus the pieces the
// package leaves to the app (GanttListHeader, GanttListSpacer,
// GanttTaskName, and GanttZoomControl, the registry's Button Group) and
// GanttTemplateSimple (React's Gantt.Template.Simple). Angular has one
// selector scope, so each part is named after its namespace member
// (`Gantt.Bar` → GanttBar, `[fuiGanttBar]`).
//
// GANTT also carries the adapter's templates that are React's children
// functions (`ganttScaleItem`, `ganttScaleRowItem`, `ganttRowsItem`,
// `ganttLinksItem`). The parts are imported here through `#/ui/gantt/…`:
// Angular's compiler imports a class an example's template uses from the
// module that exports it, and this file exports the array only. The model,
// the features and the injection functions are the package's:
//
//   import { createGanttModel, injectGanttRef } from "@fragiola/gantt-angular";
//   import { drag } from "@fragiola/gantt-angular/drag";
//   import { criticalPath } from "@fragiola/gantt-angular/critical-path";
//
// The selection, working time, scheduling and critical path entries add no
// part: a selected row and bar, a non-working scale cell and a critical bar
// or link carry their state as attributes, which the parts style.

export const GANTT = [
    GanttTemplateSimple,
    GanttRoot,
    GanttScale,
    GanttScaleItemDirective,
    GanttScaleRow,
    GanttScaleRowItemDirective,
    GanttScaleCell,
    GanttRows,
    GanttRowsItemDirective,
    GanttRow,
    GanttCell,
    GanttToggle,
    GanttTimelineCell,
    GanttBar,
    GanttProgress,
    GanttLinks,
    GanttLinksItemDirective,
    GanttLink,
    GanttResizeHandle,
    GanttProgressHandle,
    GanttDragPreview,
    GanttLinkHandle,
    GanttLinkPreview,
    GanttBaseline,
    GanttDropIndicator,
    GanttListHeader,
    GanttListSpacer,
    GanttTaskName,
    GanttZoomControl,
] as const;
