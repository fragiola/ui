import { Component } from "@angular/core";
import {
    LucideBookOpen,
    LucideChevronRight,
    LucideChevronsUpDown,
    LucideEllipsis,
    LucideFolder,
    LucideHouse,
    LucideInbox,
    LucidePlus,
    LucideSettings,
} from "@lucide/angular";
import { Input } from "#/components/atoms/fields";
import { foundation } from "#/components/families/foundation";
import { CollapsiblePrimitive } from "#/components/lib/base";
import { cn } from "#/components/lib/cn";
import { DROPDOWN_MENU } from "#/components/ui/dropdown-menu";
import { Separator } from "#/components/ui/separator";
import { SIDEBAR } from "#/components/ui/sidebar";

// An app shell. The sidebar is palette-raised; the page beside it (the Inset)
// is palette-surface, its content placeholders panels (a `line` border, no
// fill). The team's mark wears palette-neutral, the default action palette.
// Everything in the column is a component the library already has, put in
// place by the sidebar's parts:
//
// - the team switcher and the user menu are DropdownMenus whose trigger is a
//   Sidebar.MenuButton (both on the trigger's own element);
// - the "…" on a project is a DropdownMenu triggered by a Sidebar.MenuAction;
// - Documentation is a collapsible sub-menu: Fragiola Primitives'
//   Collapsible gives the behaviour, the MenuButton is its trigger and the
//   panel brings the height animation. The styled Collapsible.Root and
//   .Trigger are not used — they draw a bordered disclosure row, and the
//   MenuButton already is the row.
//
// The sidebar collapses to icons (Ctrl/⌘+B, the trigger, or the rail); the
// icons then show their label in a tooltip. Narrower than 42rem, it becomes
// a Drawer.
//
// Avatar, Breadcrumb and Collapsible.Panel are their markup (React's
// classes) until those items are ported to Angular.

const PROJECTS = ["Design system", "Marketing site", "Mobile app"];

@Component({
    selector: "example-sidebar",
    imports: [
        CollapsiblePrimitive,
        DROPDOWN_MENU,
        Input,
        LucideBookOpen,
        LucideChevronRight,
        LucideChevronsUpDown,
        LucideEllipsis,
        LucideFolder,
        LucideHouse,
        LucideInbox,
        LucidePlus,
        LucideSettings,
        Separator,
        SIDEBAR,
    ],
    host: { class: "contents" },
    template: `
        <div fuiSidebarProvider>
            <div fuiSidebarRoot collapsible="icon">
                <div fuiSidebarHeader>
                    <ul fuiSidebarMenu>
                        <li fuiSidebarMenuItem>
                            <ng-container fuiDropdownMenuRoot>
                                <button fuiDropdownMenuTrigger fuiSidebarMenuButton size="lg">
                                    <span class="palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base text-palette-contrast">F</span>
                                    <span class="flex min-w-0 flex-col leading-tight">
                                        <span class="truncate font-medium text-palette-contrast">Fragiola</span>
                                        <span class="truncate text-xs">Team plan</span>
                                    </span>
                                    <svg lucideChevronsUpDown class="ms-auto"></svg>
                                </button>
                                <ng-template fuiDropdownMenuContent side="inline-end" align="start">
                                    <div fuiDropdownMenuGroup>
                                        <div fuiDropdownMenuLabel>Teams</div>
                                        <div fuiDropdownMenuItem>Fragiola</div>
                                        <div fuiDropdownMenuItem>Acme</div>
                                    </div>
                                </ng-template>
                            </ng-container>
                        </li>
                    </ul>
                    <div fuiSidebarInput>
                        <input fuiInput placeholder="Search" aria-label="Search" />
                    </div>
                </div>

                <div fuiSidebarContent>
                    <div fuiSidebarGroup>
                        <div fuiSidebarGroupLabel>Platform</div>
                        <div fuiSidebarGroupContent>
                            <ul fuiSidebarMenu>
                                <li fuiSidebarMenuItem>
                                    <a fuiSidebarMenuButton [isActive]="true" tooltip="Home" href="#home">
                                        <svg lucideHouse></svg>
                                        <span>Home</span>
                                    </a>
                                </li>
                                <li fuiSidebarMenuItem>
                                    <a fuiSidebarMenuButton tooltip="Inbox" href="#inbox">
                                        <svg lucideInbox></svg>
                                        <span>Inbox</span>
                                    </a>
                                    <span fuiSidebarMenuBadge>12</span>
                                </li>
                                <li fuiSidebarMenuItem collapsibleRoot [defaultOpen]="true">
                                    <button collapsibleTrigger fuiSidebarMenuButton tooltip="Documentation">
                                        <svg lucideBookOpen></svg>
                                        <span>Documentation</span>
                                        <svg
                                            lucideChevronRight
                                            class="ms-auto transition-transform rtl:-scale-x-100 in-data-panel-open:rotate-90 rtl:in-data-panel-open:-rotate-90"
                                        ></svg>
                                    </button>
                                    <div *collapsiblePanel data-slot="collapsible-panel" [class]="panel">
                                        <ul fuiSidebarMenuSub>
                                            @for (page of pages; track page) {
                                                <li fuiSidebarMenuSubItem>
                                                    <a fuiSidebarMenuSubButton href="#docs">
                                                        <span>{{ page }}</span>
                                                    </a>
                                                </li>
                                            }
                                        </ul>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div fuiSidebarGroup>
                        <div fuiSidebarGroupLabel>Projects</div>
                        <button fuiSidebarGroupAction aria-label="New project">
                            <svg lucidePlus></svg>
                        </button>
                        <div fuiSidebarGroupContent>
                            <ul fuiSidebarMenu>
                                @for (project of projects; track project) {
                                    <li fuiSidebarMenuItem>
                                        <a fuiSidebarMenuButton [tooltip]="project" href="#project">
                                            <svg lucideFolder></svg>
                                            <span>{{ project }}</span>
                                        </a>
                                        <ng-container fuiDropdownMenuRoot>
                                            <button
                                                fuiDropdownMenuTrigger
                                                fuiSidebarMenuAction
                                                [showOnHover]="true"
                                                [attr.aria-label]="project + ' actions'"
                                            >
                                                <svg lucideEllipsis></svg>
                                            </button>
                                            <ng-template fuiDropdownMenuContent side="inline-end" align="start">
                                                <div fuiDropdownMenuItem>Open</div>
                                                <div fuiDropdownMenuItem>Share</div>
                                                <div fuiDropdownMenuSeparator></div>
                                                <div fuiDropdownMenuItem class="palette-danger">Delete</div>
                                            </ng-template>
                                        </ng-container>
                                    </li>
                                }
                            </ul>
                        </div>
                    </div>
                </div>

                <div fuiSidebarFooter>
                    <ul fuiSidebarMenu>
                        <li fuiSidebarMenuItem>
                            <a fuiSidebarMenuButton tooltip="Settings" href="#settings">
                                <svg lucideSettings></svg>
                                <span>Settings</span>
                            </a>
                        </li>
                        <li fuiSidebarMenuItem>
                            <ng-container fuiDropdownMenuRoot>
                                <button fuiDropdownMenuTrigger fuiSidebarMenuButton size="lg">
                                    <span data-slot="avatar" class="relative flex shrink-0 overflow-hidden size-8 rounded-md">
                                        <span
                                            data-slot="avatar-fallback"
                                            class="absolute inset-0 flex size-full items-center justify-center bg-palette-soft text-sm font-medium text-palette-contrast rounded-md"
                                            >AL</span
                                        >
                                    </span>
                                    <span class="flex min-w-0 flex-col leading-tight">
                                        <span class="truncate font-medium text-palette-contrast">Ada Lovelace</span>
                                        <span class="truncate text-xs">ada&#64;example.com</span>
                                    </span>
                                    <svg lucideChevronsUpDown class="ms-auto"></svg>
                                </button>
                                <ng-template fuiDropdownMenuContent side="inline-end" align="end">
                                    <div fuiDropdownMenuItem>Account</div>
                                    <div fuiDropdownMenuItem>Billing</div>
                                    <div fuiDropdownMenuSeparator></div>
                                    <div fuiDropdownMenuItem>Log out</div>
                                </ng-template>
                            </ng-container>
                        </li>
                    </ul>
                </div>
                <button fuiSidebarRail></button>
            </div>

            <main fuiSidebarInset>
                <header class="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3">
                    <button fuiSidebarTrigger></button>
                    <div fuiSeparator orientation="vertical" class="h-4"></div>
                    <nav data-slot="breadcrumb" aria-label="breadcrumb">
                        <ol data-slot="breadcrumb-list" class="flex flex-wrap items-center gap-1.5 text-sm text-palette-accent/85">
                            <li data-slot="breadcrumb-item" class="inline-flex items-center gap-1.5">
                                <a data-slot="breadcrumb-link" [class]="breadcrumbLink" href="#platform">Platform</a>
                            </li>
                            <li data-slot="breadcrumb-separator" aria-hidden="true" [class]="breadcrumbSeparator">
                                <svg lucideChevronRight class="rtl:-scale-x-100"></svg>
                            </li>
                            <li data-slot="breadcrumb-item" class="inline-flex items-center gap-1.5">
                                <span
                                    data-slot="breadcrumb-page"
                                    aria-current="page"
                                    aria-disabled="true"
                                    class="rounded-md px-1 py-0.5 font-normal text-palette-contrast"
                                    >Home</span
                                >
                            </li>
                        </ol>
                    </nav>
                </header>
                <div class="grid flex-1 auto-rows-min grid-cols-3 gap-4 p-4">
                    <div class="aspect-video rounded-lg border border-palette-line"></div>
                    <div class="aspect-video rounded-lg border border-palette-line"></div>
                    <div class="aspect-video rounded-lg border border-palette-line"></div>
                    <div class="col-span-3 min-h-48 rounded-lg border border-palette-line"></div>
                </div>
            </main>
        </div>
    `,
})
export default class SidebarExample {
    protected readonly projects = PROJECTS;
    protected readonly pages = ["Introduction", "Get started", "Tutorials"];
    // Collapsible.Panel's look (the disclosure family's panel), restated.
    protected readonly panel = cn(
        "overflow-hidden h-(--accordion-panel-height,var(--collapsible-panel-height))",
        "transition-[height,opacity] duration-200 ease-out motion-reduce:transition-none",
        "data-starting-style:h-0 data-starting-style:opacity-0",
        "data-ending-style:h-0 data-ending-style:opacity-0",
    );
    protected readonly breadcrumbLink = cn(
        foundation.secondary(),
        foundation.hover(),
        foundation.focus(),
        "rounded-md px-1 py-0.5 transition-colors duration-150 hover:text-palette-contrast",
    );
    protected readonly breadcrumbSeparator = cn(
        foundation.secondary(),
        "inline-flex items-center [&_svg]:size-icon-sm",
    );
}
