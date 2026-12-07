import { Component, input, output, signal } from "@angular/core";
import { NAV } from "#/blocks/application-shell-03/data";
import { NAVIGATION_MENU } from "#/ui/navigation-menu";

// The header's navigation, from 42rem: a link per page, and a menu for the
// pages under Projects and Reports, each with a line on what it is. The
// current page is the active link (`aria-current="page"`); choosing a page
// in a menu closes it. A page chosen is emitted (`navigate`, React's
// `onNavigate`). A component that renders the navigation (`contents`).
//
// The links point at anchors and stop there (`preventDefault`), so the
// menu is closed through its value rather than `closeOnClick`, which yields
// to a prevented click in Angular.
@Component({
    selector: "[fuiTopNav]",
    imports: [NAVIGATION_MENU],
    host: { class: "contents" },
    template: `
        <nav fuiNavigationMenuRoot aria-label="Main" [value]="openMenu()" (valueChange)="openMenu.set($event)">
            <ul fuiNavigationMenuList>
                @for (entry of nav; track $index) {
                    @if (entry.kind === "link") {
                        <li fuiNavigationMenuItem>
                            <a
                                fuiNavigationMenuLink
                                [href]="'#' + entry.page.id"
                                [active]="entry.page.id === current()"
                                [attr.aria-current]="entry.page.id === current() ? 'page' : null"
                                [class]="link"
                                (click)="go($event, entry.page.id)"
                                >{{ entry.page.title }}</a
                            >
                        </li>
                    } @else {
                        <li fuiNavigationMenuItem>
                            <button fuiNavigationMenuTrigger>{{ entry.label }}</button>
                            <ng-template fuiNavigationMenuContent>
                                <ul [class]="list">
                                    @for (page of entry.pages; track page.id) {
                                        <li [class]="item">
                                            <a
                                                fuiNavigationMenuLink
                                                [href]="'#' + page.id"
                                                [active]="page.id === current()"
                                                [attr.aria-current]="page.id === current() ? 'page' : null"
                                                (click)="go($event, page.id)"
                                                >{{ page.title }}</a
                                            >
                                            <p [class]="description">{{ page.description }}</p>
                                        </li>
                                    }
                                </ul>
                            </ng-template>
                        </li>
                    }
                }
            </ul>
            <ng-template fuiNavigationMenuPortal>
                <div fuiNavigationMenuPositioner side="bottom" align="start">
                    <div fuiNavigationMenuPopup>
                        <div fuiNavigationMenuViewport></div>
                    </div>
                </div>
            </ng-template>
        </nav>
    `,
})
export class TopNav {
    readonly current = input.required<string>();
    readonly navigate = output<string>();
    protected readonly nav = NAV;
    protected readonly openMenu = signal<string | null>(null);
    protected readonly link = "px-3";
    protected readonly list = "grid w-72 gap-1 p-1";
    protected readonly item = "flex flex-col gap-0.5 p-2";
    protected readonly description = "text-xs text-palette-accent/85";

    protected go(event: MouseEvent, page: string): void {
        event.preventDefault();
        this.navigate.emit(page);
        this.openMenu.set(null);
    }
}
