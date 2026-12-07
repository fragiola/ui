import { Component } from "@angular/core";
import { LucideChevronDown } from "@lucide/angular";
import { ACCORDION } from "#/components/ui/accordion";

// A pricing page's FAQ, in the default look. The accordion is a panel on
// the floor (a line border, no fill of its own); open items read the same
// as closed ones, only the chevron turns. More than one item can be open at
// once — `[multiple]="false"` on the root keeps one. Then the one state a
// reader needs, a disabled item. An accordion has no colour of its own, so
// there is no palettes row.
//
// The root carries a width. The preview centres its demo with flex, so a
// widthless root shrinks to its closed triggers and then stretches to the
// panel's paragraph on open — the whole demo jumped. Width comes from the
// container, never from the item.
@Component({
    selector: "example-accordion",
    imports: [ACCORDION, LucideChevronDown],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full max-w-xl flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiAccordionRoot>
                <div fuiAccordionItem>
                    <h3 fuiAccordionHeader>
                        <button fuiAccordionTrigger>
                            Can I change my plan later?
                            <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                        </button>
                    </h3>
                    <div fuiAccordionPanel>
                        <div fuiAccordionContent>
                            Yes. Upgrades apply at once and are prorated; downgrades take effect at the end of the billing period.
                        </div>
                    </div>
                </div>
                <div fuiAccordionItem>
                    <h3 fuiAccordionHeader>
                        <button fuiAccordionTrigger>
                            How do refunds work?
                            <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                        </button>
                    </h3>
                    <div fuiAccordionPanel>
                        <div fuiAccordionContent>
                            Annual plans can be refunded in full within 30 days. Monthly plans are not refunded, but you can cancel at any time.
                        </div>
                    </div>
                </div>
                <div fuiAccordionItem>
                    <h3 fuiAccordionHeader>
                        <button fuiAccordionTrigger>
                            Do you offer a discount for nonprofits?
                            <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                        </button>
                    </h3>
                    <div fuiAccordionPanel>
                        <div fuiAccordionContent>
                            Yes. Write to us from your organisation's address and we apply 50% off every plan.
                        </div>
                    </div>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div fuiAccordionRoot>
                    <div fuiAccordionItem [disabled]="true">
                        <h3 fuiAccordionHeader>
                            <button fuiAccordionTrigger>
                                Enterprise contracts
                                <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                            </button>
                        </h3>
                        <div fuiAccordionPanel>
                            <div fuiAccordionContent>Talk to sales for a custom contract.</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class AccordionExample {}
