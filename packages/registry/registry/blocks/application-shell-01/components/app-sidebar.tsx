"use client";

import { UserMenu } from "#/blocks/application-shell-01/components/user-menu";
import {
    NAV,
    type PageId,
    WORKSPACE,
} from "#/blocks/application-shell-01/data";
import { Sidebar, useSidebar } from "#/ui/sidebar";

// The column: the workspace's mark, the pages in their groups, the user
// menu at the foot. Collapsed to icons, each item shows its label in a
// tooltip; in the drawer (a narrow page), choosing a page closes it.
export function AppSidebar({
    current,
    onNavigate,
}: {
    current: PageId;
    onNavigate: (page: PageId) => void;
}) {
    const { isMobile, setOpenMobile } = useSidebar();
    return (
        <Sidebar.Root collapsible="icon">
            <Sidebar.Header>
                <Sidebar.Menu>
                    <Sidebar.MenuItem>
                        <Sidebar.MenuButton
                            size="lg"
                            tooltip={WORKSPACE.name}
                            onClick={() => onNavigate("overview")}
                        >
                            <span className="palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base font-semibold text-palette-contrast">
                                {WORKSPACE.initial}
                            </span>
                            <span className="flex min-w-0 flex-col leading-tight">
                                <span className="truncate font-medium text-palette-contrast">
                                    {WORKSPACE.name}
                                </span>
                                <span className="truncate text-xs">
                                    {WORKSPACE.plan}
                                </span>
                            </span>
                        </Sidebar.MenuButton>
                    </Sidebar.MenuItem>
                </Sidebar.Menu>
            </Sidebar.Header>
            <Sidebar.Content>
                <nav aria-label="Main" className="flex flex-col gap-2">
                    {NAV.map((group) => (
                        <Sidebar.Group key={group.label}>
                            <Sidebar.GroupLabel>
                                {group.label}
                            </Sidebar.GroupLabel>
                            <Sidebar.GroupContent>
                                <Sidebar.Menu>
                                    {group.pages.map((page) => (
                                        <Sidebar.MenuItem key={page.id}>
                                            <Sidebar.MenuButton
                                                isActive={page.id === current}
                                                aria-current={
                                                    page.id === current
                                                        ? "page"
                                                        : undefined
                                                }
                                                tooltip={page.title}
                                                onClick={() => {
                                                    onNavigate(page.id);
                                                    if (isMobile)
                                                        setOpenMobile(false);
                                                }}
                                            >
                                                <page.icon />
                                                <span>{page.title}</span>
                                            </Sidebar.MenuButton>
                                            {page.badge !== undefined && (
                                                <Sidebar.MenuBadge>
                                                    {page.badge}
                                                    <span className="sr-only">
                                                        {" "}
                                                        new
                                                    </span>
                                                </Sidebar.MenuBadge>
                                            )}
                                        </Sidebar.MenuItem>
                                    ))}
                                </Sidebar.Menu>
                            </Sidebar.GroupContent>
                        </Sidebar.Group>
                    ))}
                </nav>
            </Sidebar.Content>
            <Sidebar.Footer>
                <UserMenu
                    onSettings={() => {
                        onNavigate("settings");
                        if (isMobile) setOpenMobile(false);
                    }}
                />
            </Sidebar.Footer>
            <Sidebar.Rail />
        </Sidebar.Root>
    );
}
