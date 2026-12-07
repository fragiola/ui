import {
    afterRenderEffect,
    Component,
    computed,
    type ElementRef,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { TEXT } from "#/atoms/text";
import { AccountMenu } from "#/blocks/application-shell-03/components/account-menu";
import { MobileNav } from "#/blocks/application-shell-03/components/mobile-nav";
import { Notifications } from "#/blocks/application-shell-03/components/notifications";
import { TopNav } from "#/blocks/application-shell-03/components/top-nav";
import { pageOf } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { TOAST } from "#/ui/toast";
import { TOOLTIP } from "#/ui/tooltip";

// Application Shell 03 — a top navigation: the header holds the app's mark,
// a navigation menu (links, and menus of the pages under them), the
// notifications popover and the avatar's menu. Under 42rem the navigation
// moves into a drawer behind a menu button. Choosing a page moves the focus
// to its title. Mount it around the app's routes.
//
//   <div fuiApplicationShell03></div>
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiApplicationShell03]",
    imports: [
        AccountMenu,
        MobileNav,
        Notifications,
        TEXT,
        TOAST,
        TOOLTIP,
        TopNav,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider>
            <header [class]="header">
                <div [class]="narrow">
                    <div fuiMobileNav [current]="current()" (navigate)="current.set($event)"></div>
                </div>
                <span [class]="brand"><span aria-hidden="true" [class]="mark">A</span>Acme</span>
                <div [class]="wide">
                    <div fuiTopNav [current]="current()" (navigate)="current.set($event)"></div>
                </div>
                <ng-container fuiTooltipProvider>
                    <div [class]="actions">
                        <div fuiNotifications></div>
                        <div fuiAccountMenu (navigate)="current.set($event)"></div>
                    </div>
                </ng-container>
            </header>
            <main #content [class]="body">
                <div [class]="heading">
                    <h1 fuiTextHeading tabindex="-1" [class]="title">{{ page().title }}</h1>
                    <p [class]="lead">{{ page().description }}</p>
                </div>
                <div [class]="grid">
                    <div [class]="tile"></div>
                    <div [class]="tile"></div>
                    <div [class]="tile"></div>
                </div>
                <div [class]="panel"></div>
            </main>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class ApplicationShell03 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly current = signal("home");
    protected readonly page = computed(() => pageOf(this.current()));
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex min-h-full w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3 @3xl:gap-6 @3xl:px-6";
    protected readonly narrow = "@2xl:hidden";
    protected readonly brand = "flex items-center gap-2 font-semibold";
    protected readonly mark =
        "palette-neutral flex size-7 items-center justify-center rounded-md bg-palette-base text-sm text-palette-contrast";
    protected readonly wide = "hidden @2xl:block";
    protected readonly actions = "ms-auto flex items-center gap-1";
    protected readonly body =
        "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 @3xl:p-6";
    protected readonly heading = "flex flex-col gap-1";
    protected readonly title = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly grid = "grid gap-4 @xl:grid-cols-3";
    protected readonly tile = foundation.panel({ class: "aspect-video" });
    protected readonly panel = foundation.panel({ class: "min-h-64 flex-1" });
    private readonly content =
        viewChild.required<ElementRef<HTMLElement>>("content");

    constructor() {
        // The focus follows the page: a new one moves it to its title, once
        // it is drawn. The first render moves nothing.
        let shown: string | undefined;
        afterRenderEffect(() => {
            const current = this.current();
            if (shown !== undefined && shown !== current) {
                const title =
                    this.content().nativeElement.querySelector<HTMLElement>(
                        "h1",
                    );
                // Once the whole update is done: an overlay the same choice
                // closed (a menu, the drawer) keeps the page inert until it
                // has, then gives the focus back to its trigger unless it
                // went elsewhere.
                setTimeout(() => title?.focus());
            }
            shown = current;
        });
    }
}
