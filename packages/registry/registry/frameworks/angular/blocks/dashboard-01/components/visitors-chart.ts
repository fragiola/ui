import { Component, computed, signal } from "@angular/core";
import type { EChartsOption } from "echarts";
import {
    type DateRange,
    FIRST_DATE,
    formatDay,
    LAST_DATE,
    lastDays,
    RANGES,
    type Range,
    visitorsBetween,
} from "#/blocks/dashboard-01/data";
import { CARD, CardRoot } from "#/ui/card";
import { Chart } from "#/ui/chart";
import { DATE_RANGE_PICKER } from "#/ui/date-range-picker";
import { RANGE_CALENDAR } from "#/ui/range-calendar";
import { SEGMENTED_CONTROL } from "#/ui/segmented-control";

// Daily visitors as an area chart, over the range the toggle picks (7, 30
// or 90 days) or a custom one from the Date Range Picker beside it (any
// days the data holds; the toggle then lets go of its choice). The total
// above the chart is a polite live region, so a screen reader hears what
// the new range holds; the chart is a picture of it, in palette-blue. On a
// narrow card the controls wrap under the title. The host is the card
// (`<div fuiVisitorsChart>`).
@Component({
    selector: "[fuiVisitorsChart]",
    imports: [
        CARD,
        Chart,
        DATE_RANGE_PICKER,
        RANGE_CALENDAR,
        SEGMENTED_CONTROL,
    ],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader [class]="header">
            <div [class]="heading">
                <h2 fuiCardTitle>Visitors</h2>
                <p fuiCardDescription aria-live="polite"><span [class]="count">{{ total().toLocaleString("en-US") }}</span> {{ caption() }}</p>
            </div>
            <div [class]="controls">
                <div fuiSegmentedControlRoot aria-label="Range" [value]="range()" (valueChange)="chooseRange($event)">
                    @for (option of ranges; track option.value) {
                        <button fuiSegmentedControlItem [value]="option.value">
                            <span fuiSegmentedControlItemText>{{ option.days }} days</span>
                        </button>
                    }
                </div>
                <ng-container fuiDateRangePickerRoot [value]="custom()" (valueChange)="chooseCustom($event)">
                    <button
                        fuiDateRangePickerTrigger
                        [attr.aria-label]="custom() ? 'Custom range: ' + shown() : null"
                        [class]="trigger"
                    >{{ custom() ? shown() : "Custom range" }}</button>
                    <ng-template fuiDateRangePickerContent aria-label="Choose a range">
                        <div fuiRangeCalendarTemplateSimple [min]="first" [max]="last"></div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
        <div fuiCardContent>
            <div fuiChart [class]="chart" [option]="option()" [categories]="series().days"></div>
        </div>
    `,
})
export class VisitorsChart {
    protected readonly header =
        "flex flex-wrap items-start justify-between gap-3";
    protected readonly heading = "flex flex-col gap-1.5";
    protected readonly count = "font-medium text-palette-contrast tabular-nums";
    protected readonly controls = "flex flex-wrap items-center gap-2";
    protected readonly trigger = "w-auto";
    protected readonly chart = "palette-blue h-64";
    protected readonly ranges = RANGES;
    protected readonly first = FIRST_DATE;
    protected readonly last = LAST_DATE;

    protected readonly range = signal<Range | null>("30d");
    protected readonly custom = signal<DateRange | null>(null);
    protected readonly days = computed(
        () =>
            RANGES.find((option) => option.value === this.range())?.days ?? 30,
    );
    protected readonly shown = computed(() => {
        const custom = this.custom();
        return custom
            ? `${formatDay(custom.start)} – ${formatDay(custom.end)}`
            : "";
    });
    protected readonly caption = computed(() => {
        const custom = this.custom();
        return custom
            ? `from ${formatDay(custom.start)} to ${formatDay(custom.end)}`
            : `in the last ${this.days()} days`;
    });
    protected readonly series = computed(() =>
        visitorsBetween(this.custom() ?? lastDays(this.days())),
    );
    protected readonly total = computed(() =>
        this.series().counts.reduce((sum, count) => sum + count, 0),
    );
    protected readonly option = computed<EChartsOption>(() => ({
        tooltip: { trigger: "axis" },
        grid: { left: 44, right: 12, top: 12, bottom: 28 },
        xAxis: { boundaryGap: false },
        series: [
            {
                name: "Visitors",
                type: "line",
                smooth: true,
                showSymbol: false,
                areaStyle: { opacity: 0.2 },
                data: this.series().counts,
            },
        ],
    }));

    protected chooseRange(value: unknown): void {
        if (!value) return;
        this.range.set(value as Range);
        this.custom.set(null);
    }

    protected chooseCustom(next: unknown): void {
        if (!next) return;
        this.custom.set(next as DateRange);
        this.range.set(null);
    }
}
