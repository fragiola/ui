import { Component } from "@angular/core";
import { USAGE } from "#/blocks/settings-02/data";
import { CARD, CardRoot } from "#/ui/card";
import { METER } from "#/ui/meter";

const count = new Intl.NumberFormat("en-US");

// The workspace's usage this period against the plan's limits: a meter for
// each, named by its label and saying how much is used of how much. The
// host is the card (`<div fuiUsageCard>`).
@Component({
    selector: "[fuiUsageCard]",
    imports: [CARD, METER],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Usage</h2>
            <p fuiCardDescription>This billing period.</p>
        </div>
        <div fuiCardContent [class]="stack">
            @for (usage of usages; track usage.label) {
                <div fuiMeterRoot [value]="usage.used" [max]="usage.limit" [format]="format">
                    <span fuiMeterLabel>{{ usage.label }}</span>
                    <span fuiMeterValue>{{ text(usage) }}</span>
                    <div fuiMeterTrack><div fuiMeterIndicator></div></div>
                </div>
            }
        </div>
    `,
})
export class UsageCard {
    protected readonly stack = "flex flex-col gap-4";
    protected readonly usages = USAGE;
    protected readonly format: Intl.NumberFormatOptions = { style: "decimal" };
    protected text(usage: (typeof USAGE)[number]) {
        return `${count.format(usage.used)} of ${count.format(usage.limit)} ${usage.unit}`;
    }
}
