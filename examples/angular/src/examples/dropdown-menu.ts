import { Component } from "@angular/core";
import { LucideChevronDown, LucideEllipsis } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { DROPDOWN_MENU } from "#/components/ui/dropdown-menu";

// Two menus an app would have, in the default look: an account menu (groups,
// shortcuts, a checkbox item, a submenu of radio items) and a row's actions
// menu. The triggers are Clickable.Button, the same button surface as the
// rest of the library, on the trigger's own element. The menu travels
// through a portal and inherits the floor's palette from the owning subtree;
// the only colour is the destructive item's palette-danger, a class and not
// a prop.
@Component({
    selector: "example-dropdown-menu",
    imports: [CLICKABLE, DROPDOWN_MENU, LucideChevronDown, LucideEllipsis],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-wrap items-start gap-4 bg-palette-base text-palette-contrast">
            <ng-container fuiDropdownMenuRoot>
                <button fuiDropdownMenuTrigger fuiClickableButton variant="outline">
                    Ada Lovelace
                    <svg lucideChevronDown class="size-4"></svg>
                </button>
                <ng-template fuiDropdownMenuContent>
                    <!-- A Label sits inside a Group: the label names its group. -->
                    <div fuiDropdownMenuGroup>
                        <div fuiDropdownMenuLabel>My account</div>
                        <div fuiDropdownMenuItem>
                            <span>Profile</span>
                            <span fuiDropdownMenuShortcut>⇧⌘P</span>
                        </div>
                        <div fuiDropdownMenuItem><span>Billing</span></div>
                        <div fuiDropdownMenuItem>
                            <span>Settings</span>
                            <span fuiDropdownMenuShortcut>⌘,</span>
                        </div>
                    </div>
                    <div fuiDropdownMenuSeparator></div>
                    <div fuiDropdownMenuCheckboxItem [defaultChecked]="true">
                        <span>Email notifications</span>
                    </div>
                    <ng-container fuiDropdownMenuSub>
                        <div fuiDropdownMenuSubTrigger><span>Theme</span></div>
                        <ng-template fuiDropdownMenuSubContent>
                            <div fuiDropdownMenuRadioGroup defaultValue="system">
                                <div fuiDropdownMenuRadioItem value="light"><span>Light</span></div>
                                <div fuiDropdownMenuRadioItem value="dark"><span>Dark</span></div>
                                <div fuiDropdownMenuRadioItem value="system"><span>System</span></div>
                            </div>
                        </ng-template>
                    </ng-container>
                    <div fuiDropdownMenuSeparator></div>
                    <div fuiDropdownMenuItem [disabled]="true"><span>Switch workspace</span></div>
                    <div fuiDropdownMenuItem><span>Sign out</span></div>
                </ng-template>
            </ng-container>

            <ng-container fuiDropdownMenuRoot>
                <button
                    fuiDropdownMenuTrigger
                    fuiClickableButton
                    variant="icon"
                    shape="square"
                    aria-label="Invoice actions"
                >
                    <svg lucideEllipsis></svg>
                </button>
                <ng-template fuiDropdownMenuContent>
                    <div fuiDropdownMenuItem><span>Edit</span></div>
                    <div fuiDropdownMenuItem><span>Duplicate</span></div>
                    <div fuiDropdownMenuSeparator></div>
                    <!-- palette-danger applied from outside: no tone input -->
                    <div fuiDropdownMenuItem class="palette-danger"><span>Delete</span></div>
                </ng-template>
            </ng-container>
        </div>
    `,
})
export default class DropdownMenuExample {}
