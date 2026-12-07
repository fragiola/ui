import { DragPreview, ProgressHandle, ResizeHandle } from "./features/bar-drag";
import { Baseline } from "./features/baselines";
import { LinkHandle, LinkPreview } from "./features/linking";
import { DropIndicator } from "./features/reorder";
import { ZoomControl } from "./features/zoom";
import { ListHeader, ListSpacer, TaskName } from "./layout";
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
} from "./parts";
import { Template } from "./templates";

// Gantt — an accessible Gantt chart, in Vue (React's: ui/gantt.tsx, which
// says what it is and how it is built), from @fragiola/gantt-vue, styled by
// the `timeline` family. A special component: a styled layer over a
// published package, installed with one command.
//
// One export, `Gantt`: the package's parts under the same names and its
// feature entries' (ResizeHandle, ProgressHandle and DragPreview from
// `/drag`, LinkHandle and LinkPreview from `/linking`, Baseline from
// `/baselines`, DropIndicator from `/reorder`), each wearing its `timeline`
// member, plus the pieces the package leaves to the app: the list's
// ListHeader and ListSpacer in a scale row's `#start` slot, a task's
// TaskName, and the ZoomControl of `/zoom` (the registry's Button Group).
// The model, the features and the composables are the package's:
//
//   import { createGanttModel, useGanttRef } from "@fragiola/gantt-vue";
//   import { drag } from "@fragiola/gantt-vue/drag";
//   import { criticalPath } from "@fragiola/gantt-vue/critical-path";
//
// A part's `class` is a value (Vue normalises a class binding): a bar's
// palette per task reads the task the Rows' slot gives,
// `:class="paletteOf(task)"`, where React's className is a function of the
// bar's state. The parts' slots are the package's (`v-slot="{ task }"` on Rows,
// `v-slot="{ linkId }"` on Links, `#start` before a scale row's cells).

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
