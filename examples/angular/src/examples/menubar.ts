import { Component } from "@angular/core";
import { MENUBAR } from "#/components/ui/menubar";

// A document editor's bar: one tab stop, the arrows move along it, and once
// a menu is open the arrows and the pointer move from one menu to the next.
// Each menu is the same list as a dropdown menu — shortcuts, a submenu,
// checkbox and radio items — from the shared menu family. The bar names
// itself for assistive technology (`aria-label`).
@Component({
    selector: "example-menubar",
    imports: [MENUBAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-col items-start gap-4 bg-palette-base text-palette-contrast">
            <div fuiMenubarRoot aria-label="Document">
                <ng-container fuiMenubarMenu>
                    <button fuiMenubarTrigger>File</button>
                    <ng-template fuiMenubarContent>
                        <div fuiMenubarItem>
                            <span>New document</span>
                            <span fuiMenubarShortcut>⌘N</span>
                        </div>
                        <div fuiMenubarItem>
                            <span>Open…</span>
                            <span fuiMenubarShortcut>⌘O</span>
                        </div>
                        <ng-container fuiMenubarSub>
                            <div fuiMenubarSubTrigger><span>Share</span></div>
                            <ng-template fuiMenubarSubContent>
                                <div fuiMenubarItem><span>Copy link</span></div>
                                <div fuiMenubarItem><span>Email</span></div>
                            </ng-template>
                        </ng-container>
                        <div fuiMenubarSeparator></div>
                        <div fuiMenubarItem [disabled]="true">
                            <span>Print…</span>
                            <span fuiMenubarShortcut>⌘P</span>
                        </div>
                    </ng-template>
                </ng-container>
                <ng-container fuiMenubarMenu>
                    <button fuiMenubarTrigger>Edit</button>
                    <ng-template fuiMenubarContent>
                        <div fuiMenubarItem>
                            <span>Undo</span>
                            <span fuiMenubarShortcut>⌘Z</span>
                        </div>
                        <div fuiMenubarItem>
                            <span>Redo</span>
                            <span fuiMenubarShortcut>⇧⌘Z</span>
                        </div>
                        <div fuiMenubarSeparator></div>
                        <div fuiMenubarItem>
                            <span>Find</span>
                            <span fuiMenubarShortcut>⌘F</span>
                        </div>
                    </ng-template>
                </ng-container>
                <ng-container fuiMenubarMenu>
                    <button fuiMenubarTrigger>View</button>
                    <ng-template fuiMenubarContent>
                        <div fuiMenubarCheckboxItem [defaultChecked]="true">
                            <span>Show ruler</span>
                        </div>
                        <div fuiMenubarCheckboxItem>
                            <span>Show word count</span>
                        </div>
                        <div fuiMenubarSeparator></div>
                        <div fuiMenubarGroup>
                            <div fuiMenubarLabel>Zoom</div>
                            <div fuiMenubarRadioGroup defaultValue="100">
                                <div fuiMenubarRadioItem value="75"><span>75%</span></div>
                                <div fuiMenubarRadioItem value="100"><span>100%</span></div>
                                <div fuiMenubarRadioItem value="150"><span>150%</span></div>
                            </div>
                        </div>
                    </ng-template>
                </ng-container>
                <ng-container fuiMenubarMenu>
                    <button fuiMenubarTrigger>Help</button>
                    <ng-template fuiMenubarContent>
                        <div fuiMenubarItem><span>Keyboard shortcuts</span></div>
                        <div fuiMenubarItem><span>About</span></div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class MenubarExample {}
