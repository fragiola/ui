import { NgTemplateOutlet } from "@angular/common";
import {
    afterRenderEffect,
    Component,
    computed,
    contentChild,
    type ElementRef,
    input,
    signal,
    TemplateRef,
    viewChild,
} from "@angular/core";
import { LucideChevronRight } from "@lucide/angular";
import { AppSidebar } from "#/blocks/application-shell-01/components/app-sidebar";
import {
    type Page,
    type PageId,
    pageOf,
    WORKSPACE,
} from "#/blocks/application-shell-01/data";
import { cn } from "#/lib/cn";
import { BREADCRUMB } from "#/ui/breadcrumb";
import { Separator } from "#/ui/separator";
import { SIDEBAR } from "#/ui/sidebar";
import { TOAST } from "#/ui/toast";

// The frame: the sidebar (it collapses to icons from its trigger, the rail
// or Ctrl/⌘+B, and is a drawer below 42rem), and beside it the page, under a
// header with the trigger and the breadcrumb of where you are. The shell
// keeps the current page; the consumer's `<ng-template let-page>` draws it
// (React's `children(page)`), so another block can live in this shell
// (Dashboard 01 does), and moves the focus to its `h1` when it changes. Its
// toasts (the user menu's) have their own provider and stack.
//
//   <div fuiAppShell class="palette-surface-blue">
//     <ng-template let-page><div fuiPagePlaceholder [page]="page"></div></ng-template>
//   </div>
//
// `class` is the palette channel of the page (the Inset): a surface-tier
// palette replaces its floor. The sidebar stays raised. A component that
// renders the frame (`contents`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** What the consumer's template receives: the current page, as `let-page`. */
export type AppShellContext = { $implicit: Page };

@Component({
    selector: "[fuiAppShell]",
    imports: [
        AppSidebar,
        BREADCRUMB,
        LucideChevronRight,
        NgTemplateOutlet,
        Separator,
        SIDEBAR,
        TOAST,
    ],
    host: { class: "contents" },
    template: `
        <ng-container fuiToastProvider>
            <div fuiSidebarProvider>
                <div fuiAppSidebar [current]="current()" (navigate)="current.set($event)"></div>
                <main fuiSidebarInset [class]="inset()">
                    <header [class]="header">
                        <button fuiSidebarTrigger></button>
                        <div fuiSeparator orientation="vertical" [class]="rule"></div>
                        <nav fuiBreadcrumbRoot>
                            <ol fuiBreadcrumbList>
                                <li fuiBreadcrumbItem [class]="wide">
                                    <a fuiBreadcrumbLink href="#overview" (click)="home($event)">{{ workspace.name }}</a>
                                </li>
                                <li fuiBreadcrumbSeparator [class]="wide">
                                    <svg lucideChevronRight [class]="mirror"></svg>
                                </li>
                                <li fuiBreadcrumbItem>{{ page().section }}</li>
                                <li fuiBreadcrumbSeparator>
                                    <svg lucideChevronRight [class]="mirror"></svg>
                                </li>
                                <li fuiBreadcrumbItem>
                                    <span fuiBreadcrumbPage>{{ page().title }}</span>
                                </li>
                            </ol>
                        </nav>
                    </header>
                    <div #content [class]="body">
                        <ng-container [ngTemplateOutlet]="template()" [ngTemplateOutletContext]="{ $implicit: page() }" />
                    </div>
                </main>
            </div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class AppShell {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly template =
        contentChild.required<TemplateRef<AppShellContext>>(TemplateRef);
    protected readonly current = signal<PageId>("overview");
    protected readonly page = computed(() => pageOf(this.current()));
    protected readonly workspace = WORKSPACE;
    protected readonly inset = computed(() =>
        cn("@container", this.userClass()),
    );
    protected readonly header =
        "flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3";
    protected readonly rule = "h-4";
    protected readonly wide = "hidden @md:inline-flex";
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly body = "flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6";
    private readonly content =
        viewChild.required<ElementRef<HTMLElement>>("content");

    constructor() {
        // The focus follows the page: a new one moves it to its title, once
        // it is drawn. The first render moves nothing.
        let shown: PageId | undefined;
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

    protected home(event: MouseEvent): void {
        event.preventDefault();
        this.current.set("overview");
    }
}
