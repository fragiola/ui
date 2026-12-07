import {
    afterRenderEffect,
    Component,
    computed,
    type ElementRef,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { LucideChevronRight } from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import { CommandSearch } from "#/blocks/application-shell-02/components/command-search";
import { NavGroups } from "#/blocks/application-shell-02/components/nav-groups";
import { TeamSwitcher } from "#/blocks/application-shell-02/components/team-switcher";
import { pageOf, TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { BREADCRUMB } from "#/ui/breadcrumb";
import { Separator } from "#/ui/separator";
import { SIDEBAR } from "#/ui/sidebar";

// Application Shell 02 — an inset sidebar: the page is a card on the
// sidebar's raised floor. At the top, the team switcher; below it, groups
// that fold and items that open the pages under them; in the header, the
// breadcrumb and a command search (⌘K or Ctrl+K) that goes to any page or
// team. The sidebar hides from its trigger or Ctrl/⌘+B, and is a drawer
// on a narrow page. The focus moves to the title of the page chosen.
//
//   <div fuiApplicationShell02></div>
//
// The one input is `class`, the palette channel of the page card
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiApplicationShell02]",
    imports: [
        BREADCRUMB,
        CommandSearch,
        LucideChevronRight,
        NavGroups,
        Separator,
        SIDEBAR,
        TeamSwitcher,
        TEXT,
    ],
    host: { class: "contents" },
    template: `
        <div fuiSidebarProvider>
            <div fuiSidebarRoot variant="inset">
                <div fuiSidebarHeader>
                    <div fuiTeamSwitcher [team]="team()" (change)="team.set($event)"></div>
                </div>
                <div fuiSidebarContent>
                    <nav fuiNavGroups [current]="current()" (navigate)="current.set($event)"></nav>
                </div>
            </div>
            <main fuiSidebarInset [class]="inset()">
                <header [class]="header">
                    <button fuiSidebarTrigger></button>
                    <div fuiSeparator orientation="vertical" [class]="rule"></div>
                    <nav fuiBreadcrumbRoot [class]="crumbs">
                        <ol fuiBreadcrumbList>
                            @for (step of trail(); track step; let first = $first) {
                                <li fuiBreadcrumbItem [class]="first ? wide : ''">{{ step }}</li>
                                <li fuiBreadcrumbSeparator [class]="first ? wide : ''">
                                    <svg lucideChevronRight [class]="mirror"></svg>
                                </li>
                            }
                            <li fuiBreadcrumbItem>
                                <span fuiBreadcrumbPage>{{ page().title }}</span>
                            </li>
                        </ol>
                    </nav>
                    <div fuiCommandSearch (navigate)="current.set($event)" (team)="team.set($event)"></div>
                </header>
                <div #content [class]="body">
                    <div [class]="heading">
                        <h1 fuiTextHeading tabindex="-1" [class]="title">{{ page().title }}</h1>
                        <p [class]="lead">{{ team().name }} · {{ page().group.label }}</p>
                    </div>
                    <div [class]="grid">
                        <div [class]="tile"></div>
                        <div [class]="tile"></div>
                        <div [class]="tile"></div>
                    </div>
                    <div [class]="panel"></div>
                </div>
            </main>
        </div>
    `,
})
export class ApplicationShell02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly team = signal<Team>(TEAMS[0] as Team);
    protected readonly current = signal("inbox");
    protected readonly page = computed(() => pageOf(this.current()));
    // The steps before the page: plain text (the team, the item the page is
    // under), each with its separator. On a phone only the page is shown.
    protected readonly trail = computed(() => {
        const page = this.page();
        const team = this.team().name;
        return page.item.pages ? [team, page.item.title] : [team];
    });
    protected readonly inset = computed(() =>
        cn("@container", this.userClass()),
    );
    protected readonly header =
        "flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3";
    protected readonly rule = "h-4";
    protected readonly crumbs = "min-w-0 flex-1";
    protected readonly wide = "hidden @md:inline-flex";
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly body = "flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6";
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
                // closed (a menu, the drawer, the command search) keeps the
                // page inert until it has, then gives the focus back to its
                // trigger unless it went elsewhere.
                setTimeout(() => title?.focus());
            }
            shown = current;
        });
    }
}
