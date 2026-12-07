import { Component, input, output } from "@angular/core";
import { LucideX } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { FILES } from "#/blocks/application-shell-04/data";
import { EMPTY } from "#/ui/empty";
import { TABS } from "#/ui/tabs";
import { TOOLTIP } from "#/ui/tooltip";

// The open files as tabs, the one in front showing its text. The arrows
// move between the tabs; the close button beside the strip closes the tab
// in front (a button inside a tab would be a control in a control). With
// no tab open, the panel says how to open one. React's `onActivate` and
// `onClose` are the `(activate)` and `(close)` outputs.
@Component({
    selector: "[fuiEditorTabs]",
    imports: [CLICKABLE, EMPTY, LucideX, TABS, TOOLTIP],
    host: { class: "contents" },
    template: `
        @if (active(); as active) {
            <div fuiTabsRoot [value]="active" (valueChange)="activate.emit(asId($event))" [class]="root">
                <div [class]="strip">
                    <div [class]="scroller">
                        <div fuiTabsList aria-label="Open files" [class]="list">
                            @for (id of tabs(); track id) {
                                <!-- An editor's tab strip is structure: square at
                                     every radius level (the shape policy). -->
                                <button fuiTabsTab [value]="id" [class]="tab">{{ labelOf(id) }}</button>
                            }
                            <span fuiTabsIndicator></span>
                        </div>
                    </div>
                    <ng-container fuiTooltipRoot>
                        <button
                            fuiTooltipTrigger
                            fuiClickableButton
                            variant="icon"
                            shape="square"
                            size="sm"
                            [attr.aria-label]="'Close ' + labelOf(active)"
                            (click)="close.emit(active)"
                        >
                            <svg lucideX></svg>
                        </button>
                        <ng-template fuiTooltipContent>Close tab</ng-template>
                    </ng-container>
                </div>
                @for (id of tabs(); track id) {
                    <div fuiTabsPanel [value]="id" [class]="panel">
                        <pre dir="ltr" [class]="text">{{ textOf(id) }}</pre>
                    </div>
                }
            </div>
        } @else {
            <div fuiEmptyRoot [class]="empty">
                <p fuiEmptyDescription>Choose a file in the tree to open it here.</p>
            </div>
        }
    `,
})
export class EditorTabs {
    readonly tabs = input.required<readonly string[]>();
    readonly active = input<string | undefined>();
    readonly activate = output<string>();
    readonly close = output<string>();
    protected readonly root = "flex h-full min-h-0 flex-col gap-0";
    protected readonly strip =
        "flex items-center gap-1 border-b border-palette-line pe-1";
    protected readonly scroller = "min-w-0 flex-1 overflow-x-auto";
    protected readonly list = "w-max";
    protected readonly tab = "rounded-none";
    protected readonly panel = "min-h-0 flex-1 overflow-auto";
    protected readonly text =
        "p-4 font-mono text-xs leading-relaxed text-palette-accent/85";
    protected readonly empty = "h-full";

    protected labelOf(id: string): string | undefined {
        return FILES[id]?.label;
    }

    protected textOf(id: string): string | undefined {
        return FILES[id]?.text;
    }

    protected asId(value: unknown): string {
        return String(value);
    }
}
