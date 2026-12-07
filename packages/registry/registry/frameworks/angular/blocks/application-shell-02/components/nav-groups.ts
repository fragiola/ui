import {
    ApplicationRef,
    Component,
    effect,
    inject,
    input,
    output,
    signal,
    untracked,
} from "@angular/core";
import { LucideChevronRight, LucideDynamicIcon } from "@lucide/angular";
import { GROUPS, pageOf } from "#/blocks/application-shell-02/data";
import { injectSidebar, SIDEBAR } from "#/ui/sidebar";

let next = 0;

// The sidebar's pages, two levels deep: a group folds from its label, and
// an item with pages under it opens them from its button. Each fold is a
// button with `aria-expanded` that controls the list it shows, so the
// keyboard and a screen reader reach it like any disclosure. Going to a
// page from elsewhere (the command search) unfolds the way to it. In the
// drawer, choosing a page closes it. A page chosen is emitted (`navigate`,
// React's `onNavigate`). The consumer's element is the `<nav>`.
@Component({
    selector: "[fuiNavGroups]",
    imports: [LucideChevronRight, LucideDynamicIcon, SIDEBAR],
    host: { "aria-label": "Main", class: "flex flex-col gap-2" },
    template: `
        @for (group of groups; track group.id) {
            <div fuiSidebarGroup>
                <button
                    type="button"
                    fuiSidebarGroupLabel
                    [attr.aria-expanded]="open().has(group.id)"
                    [attr.aria-controls]="listId(group.id)"
                    (click)="toggle(group.id)"
                >
                    {{ group.label }}<svg lucideChevronRight [class]="chevron(open().has(group.id))"></svg>
                </button>
                <div fuiSidebarGroupContent [id]="listId(group.id)" [hidden]="!open().has(group.id)">
                    <ul fuiSidebarMenu>
                        @for (item of group.items; track item.id) {
                            <li fuiSidebarMenuItem>
                                @if (item.pages; as pages) {
                                    <button
                                        type="button"
                                        fuiSidebarMenuButton
                                        [attr.aria-expanded]="open().has(item.id)"
                                        [attr.aria-controls]="listId(item.id)"
                                        (click)="toggle(item.id)"
                                    >
                                        <svg [lucideIcon]="item.icon"></svg>
                                        <span>{{ item.title }}</span>
                                        <svg lucideChevronRight [class]="chevron(open().has(item.id))"></svg>
                                    </button>
                                    <ul fuiSidebarMenuSub [id]="listId(item.id)" [hidden]="!open().has(item.id)">
                                        @for (page of pages; track page.id) {
                                            <li fuiSidebarMenuSubItem>
                                                <button
                                                    type="button"
                                                    fuiSidebarMenuSubButton
                                                    [isActive]="page.id === current()"
                                                    [attr.aria-current]="page.id === current() ? 'page' : null"
                                                    (click)="go(page.id)"
                                                >
                                                    <span>{{ page.title }}</span>
                                                </button>
                                            </li>
                                        }
                                    </ul>
                                } @else {
                                    <button
                                        type="button"
                                        fuiSidebarMenuButton
                                        [isActive]="item.id === current()"
                                        [attr.aria-current]="item.id === current() ? 'page' : null"
                                        (click)="go(item.id)"
                                    >
                                        <svg [lucideIcon]="item.icon"></svg>
                                        <span>{{ item.title }}</span>
                                    </button>
                                }
                            </li>
                        }
                    </ul>
                </div>
            </div>
        }
    `,
})
export class NavGroups {
    readonly current = input.required<string>();
    readonly navigate = output<string>();
    private readonly app = inject(ApplicationRef);
    private readonly sidebar = injectSidebar();
    private readonly id = next++;
    protected readonly groups = GROUPS;
    // Every group open at first.
    protected readonly open = signal<ReadonlySet<string>>(
        new Set(GROUPS.map((group) => group.id)),
    );
    private readonly closed =
        "ms-auto transition-transform motion-reduce:transition-none rtl:-scale-x-100";
    private readonly opened =
        "ms-auto transition-transform motion-reduce:transition-none rtl:-scale-x-100 rotate-90 rtl:-rotate-90";

    constructor() {
        // A page chosen elsewhere (and the first one): its group and its
        // item unfold.
        effect(() => {
            const { item, group } = pageOf(this.current());
            untracked(() =>
                this.open.update((ids) =>
                    ids.has(item.id) && ids.has(group.id)
                        ? ids
                        : new Set([...ids, item.id, group.id]),
                ),
            );
        });
    }

    protected listId(id: string): string {
        return `application-shell-02-${id}-${this.id}`;
    }

    protected chevron(open: boolean): string {
        return open ? this.opened : this.closed;
    }

    protected toggle(id: string): void {
        this.open.update((ids) => {
            const next = new Set(ids);
            if (!next.delete(id)) next.add(id);
            return next;
        });
        // Rendered at once, as React renders a discrete event's update: the
        // list is shown or hidden when the handler returns.
        this.app.tick();
    }

    protected go(page: string): void {
        this.navigate.emit(page);
        if (this.sidebar.isMobile()) this.sidebar.setOpenMobile(false);
    }
}
