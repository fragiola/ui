import {
    Component,
    computed,
    effect,
    input,
    signal,
    untracked,
} from "@angular/core";
import type { GanttModel } from "@fragiola/gantt-angular";
import { LucideZoomIn, LucideZoomOut } from "@lucide/angular";
import { ClickableButton } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { ButtonGroupRoot } from "#/ui/button-group";
import type { ClassValue } from "../parts";

// The zoom feature (`@fragiola/gantt-angular/zoom`) adds no part, in
// Angular as in React (ui/gantt/features/zoom.tsx): its levels are model
// state (the scales and the cell width), stepped by its commands, or by
// Ctrl or Cmd and the wheel over the chart. ZoomControl is the layer's
// piece for them: the registry's Button Group of two outline Clickables,
// "Zoom out" and "Zoom in", each disabled at the end of the levels. It
// takes the model (`[model]`: the Root's, from `injectGanttRef`, or the one
// the app made), so it sits anywhere: a toolbar above the chart. It needs
// no import of the entry: it runs the commands `zoom()` adds to the model.
//
//   <div fuiGanttZoomControl [model]="model"></div>

// What it reads and runs on the model, whatever its types and features.
type ZoomModel = {
    get(query: string): unknown;
    run(command: string, payload: object): unknown;
    subscribe(listener: () => void): () => void;
};

type ZoomState = { level: number; cellWidth: number };

type ZoomLevel = { minCellWidth: number; maxCellWidth: number };

/** Whether the model can zoom in and out. */
function boundsOf(model: ZoomModel): { zoomIn: boolean; zoomOut: boolean } {
    const zoom = model.get("zoom-level") as ZoomState;
    const levels = model.get("zoom-levels") as readonly ZoomLevel[];
    const level = levels[zoom.level];
    const first = zoom.level === 0;
    const last = zoom.level === levels.length - 1;
    return {
        zoomIn: !(last && level && zoom.cellWidth >= level.maxCellWidth),
        zoomOut: !(first && level && zoom.cellWidth <= level.minCellWidth),
    };
}

/**
 * ZoomControl — the zoom's two buttons, on the consumer's element (the
 * Button Group's root): `[model]`, the chart's, with `zoom()` installed.
 */
@Component({
    selector: "[fuiGanttZoomControl]",
    imports: [ClickableButton, LucideZoomIn, LucideZoomOut],
    hostDirectives: [{ directive: ButtonGroupRoot, inputs: ["orientation"] }],
    host: {
        "aria-label": "Zoom",
        "data-slot": "gantt-zoom-control",
        "[class]": "classes()",
    },
    template: `<button fuiClickableButton variant="outline" shape="square" size="sm" aria-label="Zoom out" [disabled]="!can().zoomOut" (click)="run('zoom.out')"><svg lucideZoomOut aria-hidden="true" [class]="icon"></svg></button><button fuiClickableButton variant="outline" shape="square" size="sm" aria-label="Zoom in" [disabled]="!can().zoomIn" (click)="run('zoom.in')"><svg lucideZoomIn aria-hidden="true" [class]="icon"></svg></button>`,
})
export class GanttZoomControl {
    /** the chart's model, with `zoom()` installed */
    // biome-ignore lint/suspicious/noExplicitAny: any chart's model, whatever its types and other features
    readonly model = input.required<GanttModel<any, any>>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly icon = iconSize.buttonSm;
    protected readonly classes = computed(() =>
        cn(timeline.zoomControl(), this.userClass()),
    );
    private readonly zoom = computed(
        () => this.model() as unknown as ZoomModel,
    );
    // read again after every commit of the model
    private readonly bounds = signal({ zoomIn: true, zoomOut: true });
    protected readonly can = this.bounds.asReadonly();

    constructor() {
        effect((onCleanup) => {
            const model = this.zoom();
            untracked(() => {
                const read = () => {
                    const next = boundsOf(model);
                    const was = this.bounds();
                    if (
                        next.zoomIn !== was.zoomIn ||
                        next.zoomOut !== was.zoomOut
                    )
                        this.bounds.set(next);
                };
                read();
                onCleanup(model.subscribe(read));
            });
        });
    }

    protected run(command: "zoom.in" | "zoom.out"): void {
        this.zoom().run(command, {});
    }
}
