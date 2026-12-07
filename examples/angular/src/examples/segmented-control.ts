import { Component, signal } from "@angular/core";
import { LucideKanban, LucideList, LucideRows2 } from "@lucide/angular";
import { TextLabel } from "#/components/atoms/text";
import { SEGMENTED_CONTROL } from "#/components/ui/segmented-control";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring takes colour. Literal here because examples are
// published source (the code panel shows this file verbatim, with a copy
// button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const ISSUES = [
    "Fix the login redirect",
    "Ship the billing page",
    "Write the changelog",
];

// A project's issue list in the default look: a view switcher over it, and a
// density picker named by its label. The checked segment is `current`
// (soft, contrast text, medium weight); its fill slides to the next one. The
// control carries no palette class. Then the states a reader needs (a
// disabled segment, a disabled control, the vertical orientation), and last
// the same control in each surface-ring palette: only the focus ring changes.
@Component({
    selector: "example-segmented-control",
    imports: [
        SEGMENTED_CONTROL,
        TextLabel,
        LucideKanban,
        LucideList,
        LucideRows2,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <span class="text-sm font-medium">Issues</span>
                    <div fuiSegmentedControlRoot aria-label="View" [(value)]="view">
                        <button fuiSegmentedControlItem value="list">
                            <svg lucideList aria-hidden="true"></svg>
                            <span fuiSegmentedControlItemText>List</span>
                        </button>
                        <button fuiSegmentedControlItem value="board">
                            <svg lucideKanban aria-hidden="true"></svg>
                            <span fuiSegmentedControlItemText>Board</span>
                        </button>
                        <button fuiSegmentedControlItem value="timeline">
                            <svg lucideRows2 aria-hidden="true"></svg>
                            <span fuiSegmentedControlItemText>Timeline</span>
                        </button>
                    </div>
                </div>
                <p class="text-sm text-palette-accent/85">{{ issues.length }} open issues, shown as a {{ view() ?? "list" }}.</p>

                <div class="flex flex-col gap-2">
                    <label fuiTextLabel id="density-label">Row density</label>
                    <div fuiSegmentedControlRoot aria-labelledby="density-label" name="density" defaultValue="comfortable">
                        <button fuiSegmentedControlItem value="compact">Compact</button>
                        <button fuiSegmentedControlItem value="comfortable">Comfortable</button>
                        <button fuiSegmentedControlItem value="spacious">Spacious</button>
                    </div>
                </div>
            </div>

            <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div fuiSegmentedControlRoot aria-label="Period" defaultValue="week">
                        <button fuiSegmentedControlItem value="day">Day</button>
                        <button fuiSegmentedControlItem value="week">Week</button>
                        <button fuiSegmentedControlItem value="month" disabled>Month</button>
                    </div>
                    <div fuiSegmentedControlRoot aria-label="Plan" defaultValue="monthly" disabled>
                        <button fuiSegmentedControlItem value="monthly">Monthly</button>
                        <button fuiSegmentedControlItem value="yearly">Yearly</button>
                    </div>
                    <div fuiSegmentedControlRoot aria-label="Align" defaultValue="top" orientation="vertical">
                        <button fuiSegmentedControlItem value="top">Top</button>
                        <button fuiSegmentedControlItem value="middle">Middle</button>
                        <button fuiSegmentedControlItem value="bottom">Bottom</button>
                    </div>
                </div>
            </div>

            <!-- the same control, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiSegmentedControlRoot [attr.aria-label]="'View, ' + palette" defaultValue="list" [class]="'palette-' + palette">
                            <button fuiSegmentedControlItem value="list">List</button>
                            <button fuiSegmentedControlItem value="board">Board</button>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class SegmentedControlExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly issues = ISSUES;
    protected readonly view = signal<string | null>("list");
}
