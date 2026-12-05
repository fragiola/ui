"use client";

import {
    DragPreview,
    ProgressHandle,
    ResizeHandle,
} from "./gantt/features/bar-drag";
import { Baseline } from "./gantt/features/baselines";
import { LinkHandle, LinkPreview } from "./gantt/features/linking";
import { DropIndicator } from "./gantt/features/reorder";
import { ZoomControl } from "./gantt/features/zoom";
import { ListHeader, ListSpacer, TaskName } from "./gantt/layout";
import {
    Bar,
    Cell,
    Link,
    Links,
    Progress,
    Root,
    Row,
    Rows,
    Scale,
    ScaleCell,
    ScaleRow,
    TimelineCell,
    Toggle,
} from "./gantt/parts";
import { Template } from "./gantt/templates";

// Gantt — an accessible Gantt chart (a task treegrid beside a virtualized
// timeline; summaries, milestones and links; moving, resizing and setting a
// bar's progress by pointer and keyboard, drawing links, zoom levels,
// working time, automatic scheduling, the critical path, baselines and
// reordering rows) from @fragiola/gantt-react, styled by the `timeline`
// family. A special component: a styled layer over a published package,
// installed with one command.
//
// One export, `Gantt`: the package's parts under the same names (Root,
// Scale, ScaleRow, ScaleCell, Rows, Row, Cell, Toggle, TimelineCell, Bar,
// Progress, Links, Link) and its feature entries' (ResizeHandle,
// ProgressHandle and DragPreview from `/drag`, LinkHandle and LinkPreview
// from `/linking`, Baseline from `/baselines`, DropIndicator from
// `/reorder`), each wearing its `timeline` member, plus the pieces the
// package leaves to the app: the list's ListHeader and ListSpacer in the
// scale, a task's TaskName, and the ZoomControl of `/zoom` (the registry's
// Button Group). The model, the features and the hooks are the package's:
//
//   import { createGanttModel, useGanttRef } from "@fragiola/gantt-react";
//   import { drag } from "@fragiola/gantt-react/drag";
//   import { linking } from "@fragiola/gantt-react/linking";
//   import { criticalPath } from "@fragiola/gantt-react/critical-path";
//
// The selection, working time, scheduling and critical path entries add no
// part: a selected row and bar, a non-working scale cell and a critical bar
// or link carry their state as attributes, which the parts style.
//
// A bar takes the palette the app gives it, per task: a palette class from
// its part's className function (`(state) => paletteOf(state.task)`),
// never a colour.
//
// Gantt.Template.Simple renders a whole chart from its document; the parts
// are there for the chart that outgrows it.
//
// See the parts for what each one adds, and families/timeline.ts for why it
// looks the way it does.

export const Gantt = {
    Template,
    Root,
    Scale,
    ScaleRow,
    ScaleCell,
    Rows,
    Row,
    Cell,
    Toggle,
    TimelineCell,
    Bar,
    Progress,
    Links,
    Link,
    ResizeHandle,
    ProgressHandle,
    DragPreview,
    LinkHandle,
    LinkPreview,
    Baseline,
    DropIndicator,
    ListHeader,
    ListSpacer,
    TaskName,
    ZoomControl,
};
