import { Component } from "@angular/core";
import { GOALS, LOAD } from "#/blocks/dashboard-02/data";
import { CARD, CardRoot } from "#/ui/card";
import { METER } from "#/ui/meter";
import { PROGRESS } from "#/ui/progress";

// The load on the services, as meters (a measure within a range, not a
// task), and the sprint's goals, as progress bars (work done out of the
// work to do). Each one is named by its label and says its value. Each
// host is its card (`<div fuiServiceLoad>`, `<div fuiSprintGoals>`).
@Component({
    selector: "[fuiServiceLoad]",
    imports: [CARD, METER],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Service load</h2>
            <p fuiCardDescription>Across every region, now.</p>
        </div>
        <div fuiCardContent [class]="content">
            @for (meter of load; track meter.label) {
                <div fuiMeterRoot [value]="meter.value">
                    <span fuiMeterLabel>{{ meter.label }}</span>
                    <span fuiMeterValue></span>
                    <div fuiMeterTrack><div fuiMeterIndicator></div></div>
                </div>
            }
        </div>
    `,
})
export class ServiceLoad {
    protected readonly content = "flex flex-col gap-4";
    protected readonly load = LOAD;
}

@Component({
    selector: "[fuiSprintGoals]",
    imports: [CARD, PROGRESS],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Sprint goals</h2>
            <p fuiCardDescription>Sprint 24 ends on Friday.</p>
        </div>
        <div fuiCardContent [class]="content">
            @for (goal of goals; track goal.label) {
                <div fuiProgressRoot [value]="goal.done" [max]="goal.total">
                    <div [class]="row">
                        <label fuiProgressLabel>{{ goal.label }}</label>
                        <span [class]="count">{{ goal.done }} of {{ goal.total }}</span>
                    </div>
                    <div fuiProgressTrack><div fuiProgressIndicator></div></div>
                </div>
            }
        </div>
    `,
})
export class SprintGoals {
    protected readonly content = "flex flex-col gap-4";
    protected readonly row = "flex items-center justify-between gap-2";
    protected readonly count = "text-sm tabular-nums text-palette-accent/85";
    protected readonly goals = GOALS;
}
