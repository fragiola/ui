import { Component } from "@angular/core";
import { LucideBold, LucideItalic, LucideUnderline } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { TOOLTIP } from "#/components/ui/tooltip";

const ACTIONS = [
    { label: "Bold", shortcut: "⌘B", icon: "bold" },
    { label: "Italic", shortcut: "⌘I", icon: "italic" },
    { label: "Underline", shortcut: "⌘U", icon: "underline" },
] as const;

// An editor toolbar, in the default look: icon buttons whose names live in
// tooltips. The tooltip travels through a portal and inherits the floor's
// palette from the owning subtree. The provider shares the delay between
// triggers: once one tooltip is open, moving to the next button opens its
// tooltip without waiting again.
@Component({
    selector: "example-tooltip",
    imports: [CLICKABLE, LucideBold, LucideItalic, LucideUnderline, TOOLTIP],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex items-center gap-1 bg-palette-base text-palette-contrast">
            <ng-container fuiTooltipProvider>
                @for (action of actions; track action.label) {
                    <ng-container fuiTooltipRoot>
                        <button
                            fuiTooltipTrigger
                            fuiClickableButton
                            variant="icon"
                            shape="square"
                            [attr.aria-label]="action.label"
                        >
                            @switch (action.icon) {
                                @case ("bold") { <svg lucideBold></svg> }
                                @case ("italic") { <svg lucideItalic></svg> }
                                @case ("underline") { <svg lucideUnderline></svg> }
                            }
                        </button>
                        <ng-template fuiTooltipContent>{{ action.label }} {{ action.shortcut }}</ng-template>
                    </ng-container>
                }
            </ng-container>
        </div>
    `,
})
export default class TooltipExample {
    protected readonly actions = ACTIONS;
}
