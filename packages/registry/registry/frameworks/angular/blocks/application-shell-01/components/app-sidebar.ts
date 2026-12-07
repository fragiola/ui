import { Component, input, output } from "@angular/core";
import { LucideDynamicIcon } from "@lucide/angular";
import { UserMenu } from "#/blocks/application-shell-01/components/user-menu";
import {
    NAV,
    type PageId,
    WORKSPACE,
} from "#/blocks/application-shell-01/data";
import { injectSidebar, SIDEBAR } from "#/ui/sidebar";

// The column: the workspace's mark, the pages in their groups, the user
// menu at the foot. Collapsed to icons, each item shows its label in a
// tooltip; in the drawer (a narrow page), choosing a page closes it. A page
// chosen is emitted (`navigate`, React's `onNavigate`). A component that
// renders the column (`contents`), inside the Sidebar.Provider.
@Component({
    selector: "[fuiAppSidebar]",
    imports: [LucideDynamicIcon, SIDEBAR, UserMenu],
    host: { class: "contents" },
    template: `
        <div fuiSidebarRoot collapsible="icon">
            <div fuiSidebarHeader>
                <ul fuiSidebarMenu>
                    <li fuiSidebarMenuItem>
                        <button type="button" fuiSidebarMenuButton size="lg" [tooltip]="workspace.name" (click)="navigate.emit('overview')">
                            <span [class]="mark">{{ workspace.initial }}</span>
                            <span [class]="identity">
                                <span [class]="name">{{ workspace.name }}</span>
                                <span [class]="plan">{{ workspace.plan }}</span>
                            </span>
                        </button>
                    </li>
                </ul>
            </div>
            <div fuiSidebarContent>
                <nav aria-label="Main" [class]="groups">
                    @for (group of nav; track group.label) {
                        <div fuiSidebarGroup>
                            <div fuiSidebarGroupLabel>{{ group.label }}</div>
                            <div fuiSidebarGroupContent>
                                <ul fuiSidebarMenu>
                                    @for (page of group.pages; track page.id) {
                                        <li fuiSidebarMenuItem>
                                            <button
                                                type="button"
                                                fuiSidebarMenuButton
                                                [isActive]="page.id === current()"
                                                [attr.aria-current]="page.id === current() ? 'page' : null"
                                                [tooltip]="page.title"
                                                (click)="choose(page.id)"
                                            >
                                                <svg [lucideIcon]="page.icon"></svg>
                                                <span>{{ page.title }}</span>
                                            </button>
                                            @if (page.badge !== undefined) {
                                                <span fuiSidebarMenuBadge>{{ page.badge }}<span [class]="hidden">&#32;new</span></span>
                                            }
                                        </li>
                                    }
                                </ul>
                            </div>
                        </div>
                    }
                </nav>
            </div>
            <div fuiSidebarFooter>
                <div fuiUserMenu (settings)="choose('settings')"></div>
            </div>
            <button fuiSidebarRail></button>
        </div>
    `,
})
export class AppSidebar {
    readonly current = input.required<PageId>();
    readonly navigate = output<PageId>();
    private readonly sidebar = injectSidebar();
    protected readonly workspace = WORKSPACE;
    protected readonly nav = NAV;
    protected readonly mark =
        "palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base font-semibold text-palette-contrast";
    protected readonly identity = "flex min-w-0 flex-col leading-tight";
    protected readonly name = "truncate font-medium text-palette-contrast";
    protected readonly plan = "truncate text-xs";
    protected readonly groups = "flex flex-col gap-2";
    protected readonly hidden = "sr-only";

    protected choose(page: PageId): void {
        this.navigate.emit(page);
        if (this.sidebar.isMobile()) this.sidebar.setOpenMobile(false);
    }
}
