import { createGanttModel, type GanttDocumentInput } from "@fragiola/gantt-vue";
import { criticalPath } from "@fragiola/gantt-vue/critical-path";
import { drag } from "@fragiola/gantt-vue/drag";
import { linking } from "@fragiola/gantt-vue/linking";
import { scheduling } from "@fragiola/gantt-vue/scheduling";
import { selection } from "@fragiola/gantt-vue/selection";
import { zoom } from "@fragiola/gantt-vue/zoom";
import { ZOOM_LEVELS } from "#/blocks/project-01/data";

// The roadmap's model (React's roadmap-chart.tsx exports it beside its
// component; a Vue SFC exports only its component).

/**
 * The roadmap's model, from a document: one task selected at a time, drag,
 * linking, the zoom (at `level`), scheduling (a task pushed later pushes
 * the ones after it) and, with `critical`, the critical path. The features
 * are fixed for a model's life: the critical path's toggle makes a new
 * model from the current document.
 */
export function createRoadmap(
    document: GanttDocumentInput,
    { critical, level }: { critical: boolean; level: number },
) {
    return createGanttModel(document, {
        features: [
            selection({ mode: "single" }),
            drag(),
            linking(),
            zoom({ levels: ZOOM_LEVELS, level }),
            scheduling(),
            ...(critical ? [criticalPath()] : []),
        ],
    });
}

export type Roadmap = ReturnType<typeof createRoadmap>;
