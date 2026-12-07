import { Component, computed, input } from "@angular/core";
import { Badge } from "#/atoms/badge";
import {
    METRICS,
    NOTE,
    TASKS,
    WEEK,
    type WidgetKind,
} from "#/blocks/builder-01/data";
import { CHECKBOX } from "#/ui/checkbox";
import { FIELD } from "#/ui/field";

/** React's useId: the task boxes' ids apart from another card's. */
let ids = 0;

const max = Math.max(...WEEK.map((d) => d.value));
const step = 100 / (WEEK.length - 1);

// What a widget shows, by its kind. `index` is the widget's number among
// its kind (`metric-2` is the second metric), so two metrics show two
// numbers. Each body fills its card's content and scrolls inside it when
// the card is resized smaller than it. The host renders no box of its own.
//
// The chart is the week as a line, with the days under it. The line is
// decoration: the numbers are in the list a screen reader reads instead.
@Component({
    selector: "[fuiWidgetBody]",
    imports: [Badge, CHECKBOX, FIELD],
    host: { class: "contents" },
    template: `
        @switch (kind()) {
            @case ("metric") {
                @if (metric(); as metric) {
                    <div [class]="metricBox">
                        <span [class]="secondary">{{ metric.label }}</span>
                        <div [class]="metricRow">
                            <span [class]="value">{{ metric.value }}</span>
                            <span fuiBadge [class]="metric.change.startsWith('−') ? down : up">{{ metric.change }}</span>
                        </div>
                    </div>
                }
            }
            @case ("chart") {
                <figure [class]="figure">
                    <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" [class]="line">
                        <polyline vector-effect="non-scaling-stroke" [attr.points]="points" />
                    </svg>
                    <figcaption [class]="hidden">Revenue this week, in thousands: {{ caption }}.</figcaption>
                    <div aria-hidden="true" [class]="days">
                        @for (d of week; track d.day) {
                            <span>{{ d.day }}</span>
                        }
                    </div>
                </figure>
            }
            @case ("tasks") {
                <ul [class]="tasksList">
                    @for (task of tasks; track task; let i = $index) {
                        <li>
                            <div fuiFieldChoiceRoot>
                                <button fuiCheckboxRoot [id]="taskId(i)">
                                    <span fuiCheckboxIndicator></span>
                                </button>
                                <label fuiFieldLabel [for]="taskId(i)">{{ task }}</label>
                            </div>
                        </li>
                    }
                </ul>
            }
            @default {
                <p [class]="noteClass">{{ note }}</p>
            }
        }
    `,
})
export class WidgetBody {
    readonly kind = input.required<WidgetKind>();
    readonly index = input.required<number>();
    protected readonly metricBox = "flex flex-col gap-1";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly metricRow = "flex flex-wrap items-baseline gap-2";
    protected readonly value = "text-2xl font-semibold tabular-nums";
    protected readonly down = "palette-danger";
    protected readonly up = "palette-green";
    protected readonly figure = "flex size-full min-h-16 flex-col gap-2";
    protected readonly line =
        "min-h-12 w-full flex-1 fill-none stroke-palette-ring stroke-2";
    protected readonly hidden = "sr-only";
    protected readonly days =
        "flex justify-between text-xs text-palette-accent/85";
    protected readonly tasksList = "flex flex-col gap-2";
    protected readonly noteClass = "text-sm text-palette-accent/85";
    protected readonly week = WEEK;
    protected readonly tasks = TASKS;
    protected readonly note = NOTE;
    protected readonly points = WEEK.map(
        (d, i) => `${i * step},${40 - (d.value / max) * 36}`,
    ).join(" ");
    protected readonly caption = WEEK.map((d) => `${d.day} ${d.value}`).join(
        ", ",
    );
    readonly #id = `builder-01-tasks-${++ids}`;

    protected readonly metric = computed(
        () =>
            METRICS[(this.index() - 1) % METRICS.length] ?? METRICS[0] ?? null,
    );

    protected taskId(index: number): string {
        return `${this.#id}-${index}`;
    }
}
