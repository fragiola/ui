import { Component } from "@angular/core";
import { LucideChevronDown } from "@lucide/angular";
import { COLLAPSIBLE } from "#/components/ui/collapsible";

// An order summary whose details fold away, in the default look. The
// collapsible shares the disclosure family with the accordion: one trigger,
// one panel, read from the floor's palette. It starts open here
// (`defaultOpen`), so the chevron starts turned: the trigger carries
// data-panel-open. Then the one state a reader needs, disabled. A
// collapsible has no colour of its own, so there is no palettes row.
//
// The root carries a width (see the accordion example): a widthless root
// resizes with the open panel and the demo jumps.
@Component({
    selector: "example-collapsible",
    imports: [COLLAPSIBLE, LucideChevronDown],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full max-w-xl flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiCollapsibleRoot [defaultOpen]="true">
                <button fuiCollapsibleTrigger>
                    Order #4821 · 3 items
                    <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                </button>
                <div fuiCollapsiblePanel>
                    <div fuiCollapsibleContent>
                        Wool scarf, linen shirt and a canvas tote. Shipped on March 4 from Lisbon; it arrives in two to four business days.
                    </div>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div fuiCollapsibleRoot [disabled]="true">
                    <button fuiCollapsibleTrigger>
                        Order #4790 · archived
                        <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                    </button>
                    <div fuiCollapsiblePanel>
                        <div fuiCollapsibleContent>Archived orders cannot be opened.</div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class CollapsibleExample {}
