import { NgTemplateOutlet } from "@angular/common";
import { Component, input, output, signal } from "@angular/core";
import { LucideMenu } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { NAV } from "#/blocks/application-shell-03/data";
import { menu } from "#/families/menu";
import { DRAWER } from "#/ui/drawer";
import { TOOLTIP } from "#/ui/tooltip";

// The navigation on a narrow page (under 42rem): a menu button in the
// header opens a drawer from the top edge (the block axis, the same in
// either reading direction) with every page, the menus' pages under their
// label. Choosing one goes there (`navigate`, React's `onNavigate`) and
// closes the drawer, which gives the focus back to the button. A component
// that renders the button and its drawer (`contents`).
@Component({
    selector: "[fuiMobileNav]",
    // TOOLTIP before DRAWER: on the trigger they share, the later part's
    // data-slot is the element's, and React's is the outermost trigger's.
    imports: [CLICKABLE, TOOLTIP, DRAWER, LucideMenu, NgTemplateOutlet],
    host: { class: "contents" },
    template: `
        <ng-template #link let-id="id" let-title="title">
            <li>
                <button
                    type="button"
                    [attr.aria-current]="id === current() ? 'page' : null"
                    [class]="navItem"
                    (click)="go(id)"
                >{{ title }}</button>
            </li>
        </ng-template>
        <ng-container fuiTooltipRoot>
            <ng-container fuiDrawerRoot [open]="open()" (openChange)="open.set($event)" swipeDirection="up">
                <button
                    fuiDrawerTrigger
                    fuiTooltipTrigger
                    fuiClickableButton
                    variant="icon"
                    shape="square"
                    aria-label="Open navigation"
                >
                    <svg lucideMenu></svg>
                </button>
                <ng-template fuiDrawerPortal>
                    <div fuiDrawerBackdrop></div>
                    <div fuiDrawerViewport side="up">
                        <div fuiDrawerPopup side="up">
                            <div fuiDrawerContent>
                                <div fuiDrawerHeader>
                                    <h2 fuiDrawerTitle>Navigation</h2>
                                    <p fuiDrawerDescription [class]="hidden">Every page of the app.</p>
                                </div>
                                <div fuiDrawerBody>
                                    <nav aria-label="Main">
                                        <ul [class]="list">
                                            @for (entry of nav; track $index) {
                                                @if (entry.kind === "link") {
                                                    <ng-container
                                                        [ngTemplateOutlet]="link"
                                                        [ngTemplateOutletContext]="{ id: entry.page.id, title: entry.page.title }"
                                                    />
                                                } @else {
                                                    <li [class]="section">
                                                        <span [class]="label">{{ entry.label }}</span>
                                                        <ul [class]="list">
                                                            @for (page of entry.pages; track page.id) {
                                                                <ng-container
                                                                    [ngTemplateOutlet]="link"
                                                                    [ngTemplateOutletContext]="{ id: page.id, title: page.title }"
                                                                />
                                                            }
                                                        </ul>
                                                    </li>
                                                }
                                            }
                                        </ul>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>
            </ng-container>
            <ng-template fuiTooltipContent>Open navigation</ng-template>
        </ng-container>
    `,
})
export class MobileNav {
    readonly current = input.required<string>();
    readonly navigate = output<string>();
    protected readonly open = signal(false);
    protected readonly nav = NAV;
    protected readonly navItem = menu.navItem();
    protected readonly label = menu.label();
    protected readonly list = "flex flex-col gap-1";
    protected readonly section = "flex flex-col gap-1 pt-2";
    protected readonly hidden = "sr-only";

    protected go(page: string): void {
        this.navigate.emit(page);
        this.open.set(false);
    }
}
