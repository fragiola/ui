import { Component } from "@angular/core";
import { LucideFileText } from "@lucide/angular";
import { CONTEXT_MENU } from "#/components/ui/context-menu";

// A file card with a right-click menu, in the default look. The trigger is
// any element (here a card, the trigger's own element); the menu travels
// through a portal and inherits the floor's palette from the owning subtree.
// The only colour is the destructive item's palette-danger, a class and not
// a prop.
@Component({
    selector: "example-context-menu",
    imports: [CONTEXT_MENU, LucideFileText],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-col gap-2 bg-palette-base text-palette-contrast">
            <ng-container fuiContextMenuRoot>
                <div
                    fuiContextMenuTrigger
                    class="flex w-72 items-center gap-3 rounded-lg border border-palette-line p-4"
                >
                    <svg lucideFileText class="size-icon-lg text-palette-accent/85"></svg>
                    <div class="flex flex-col">
                        <span class="text-sm font-medium">Q3 report.pdf</span>
                        <span class="text-xs text-palette-accent/85">2.4 MB · edited yesterday</span>
                    </div>
                </div>
                <ng-template fuiContextMenuContent>
                    <div fuiContextMenuItem><span>Open</span></div>
                    <div fuiContextMenuItem><span>Rename</span></div>
                    <div fuiContextMenuItem [disabled]="true"><span>Make a copy</span></div>
                    <div fuiContextMenuSeparator></div>
                    <ng-container fuiContextMenuSub>
                        <div fuiContextMenuSubTrigger><span>Share</span></div>
                        <ng-template fuiContextMenuSubContent>
                            <div fuiContextMenuItem><span>Copy link</span></div>
                            <div fuiContextMenuItem><span>Invite people…</span></div>
                        </ng-template>
                    </ng-container>
                    <div fuiContextMenuCheckboxItem [defaultChecked]="true">
                        <span>Available offline</span>
                    </div>
                    <div fuiContextMenuSeparator></div>
                    <!-- Destructive item — a palette class, not a prop -->
                    <div fuiContextMenuItem class="palette-danger"><span>Move to trash</span></div>
                </ng-template>
            </ng-container>
            <span class="text-xs text-palette-accent/85">
                Right-click the file, or long-press it on touch.
            </span>
        </div>
    `,
})
export default class ContextMenuExample {}
