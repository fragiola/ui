import { Component } from "@angular/core";
import { LucideEllipsis } from "@lucide/angular";
import { Badge } from "#/components/atoms/badge";
import { CLICKABLE } from "#/components/atoms/clickable";
import { CARD } from "#/components/ui/card";
import { PROGRESS } from "#/components/ui/progress";

// A billing page's two cards, in the default look. A card is the raised
// tier: a step above the floor, a line stroke and a light shadow, so it
// stands apart from the page by its edge, not by a colour of its own. The
// plan card carries its badge in the header's Action, its usage in the
// Content and its buttons in the Footer, the primary one palette-neutral;
// the second card lists its invoices, with a rule above its footer.
@Component({
    selector: "example-card",
    imports: [Badge, CARD, CLICKABLE, LucideEllipsis, PROGRESS],
    template: `
        <div class="palette-surface grid w-full items-start gap-6 bg-palette-base text-palette-contrast md:grid-cols-2">
            <div fuiCardRoot>
                <div fuiCardHeader>
                    <h3 fuiCardTitle>Team plan</h3>
                    <p fuiCardDescription>$48 per month, billed on the 1st.</p>
                    <div fuiCardAction>
                        <span fuiBadge>Current</span>
                    </div>
                </div>
                <div fuiCardContent class="flex flex-col gap-2">
                    <div class="flex items-center justify-between">
                        <span>Seats</span>
                        <span class="tabular-nums text-palette-accent/85">8 of 10</span>
                    </div>
                    <div fuiProgressRoot [value]="80" aria-label="Seats used">
                        <div fuiProgressTrack>
                            <div fuiProgressIndicator></div>
                        </div>
                    </div>
                </div>
                <div fuiCardFooter class="justify-end">
                    <button fuiClickableButton variant="outline">Cancel plan</button>
                    <button fuiClickableButton class="palette-neutral">Add seats</button>
                </div>
            </div>

            <div fuiCardRoot>
                <div fuiCardHeader>
                    <h3 fuiCardTitle>Invoices</h3>
                    <p fuiCardDescription>Sent to billing&#64;northwind.com when each one is issued.</p>
                    <div fuiCardAction>
                        <button fuiClickableButton variant="icon" shape="square" aria-label="Invoice options">
                            <svg lucideEllipsis></svg>
                        </button>
                    </div>
                </div>
                <div fuiCardContent>
                    <ul class="flex flex-col divide-y divide-palette-line">
                        <li class="flex justify-between py-2">
                            <span>November 2026</span>
                            <span class="tabular-nums">$48.00</span>
                        </li>
                        <li class="flex justify-between py-2">
                            <span>October 2026</span>
                            <span class="tabular-nums">$48.00</span>
                        </li>
                    </ul>
                </div>
                <div fuiCardFooter class="border-t border-palette-line pt-6">
                    <button fuiClickableButton variant="outline">Download all</button>
                </div>
            </div>
        </div>
    `,
})
export default class CardExample {}
