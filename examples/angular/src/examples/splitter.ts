import { Component } from "@angular/core";
import { SPLITTER } from "#/components/ui/splitter";

// A split view in one line: Splitter.Template.Simple puts a separator, with
// its grip, between the panels it is given. A panel that holds another
// Template.Simple nests it (a group's size is yours: the nested one takes
// `h-full`). Drag a rule, or Tab onto one and use the arrows, Home, End and
// Enter (collapse); double click resets a panel. Sizes, limits and
// collapsing are the panels' own props: "Inbox" collapses past its minimum,
// "Reply" collapses to nothing, also with Enter on the rule above it (the
// panel before, "Quarterly review", is not collapsible).
@Component({
    selector: "example-splitter",
    imports: [SPLITTER],
    template: `
        <div fuiSplitterTemplateSimple class="h-full">
            <ng-template>
                <div fuiSplitterPanel id="inbox" defaultSize="30%" minSize="20%" collapsible>
                    <section aria-label="Inbox" class="flex flex-col gap-1 p-4">
                        <h2 class="truncate font-medium">Inbox</h2>
                        <p class="text-palette-accent/85">12 unread. Drag the rule beside me.</p>
                    </section>
                </div>
            </ng-template>
            <ng-template>
                <div fuiSplitterPanel id="reading">
                    <div fuiSplitterTemplateSimple orientation="vertical" class="h-full">
                        <ng-template>
                            <div fuiSplitterPanel id="message" minSize="30%">
                                <section aria-label="Quarterly review" class="flex flex-col gap-1 p-4">
                                    <h2 class="truncate font-medium">Quarterly review</h2>
                                    <p class="text-palette-accent/85">The numbers are in. A nested group, stacked.</p>
                                </section>
                            </div>
                        </ng-template>
                        <ng-template>
                            <div fuiSplitterPanel id="reply" defaultSize="35%" minSize="20%" collapsible>
                                <section aria-label="Reply" class="flex flex-col gap-1 p-4">
                                    <h2 class="truncate font-medium">Reply</h2>
                                    <p class="text-palette-accent/85">Focus the rule above me and press Enter.</p>
                                </section>
                            </div>
                        </ng-template>
                    </div>
                </div>
            </ng-template>
        </div>
    `,
})
export default class SplitterExample {}
