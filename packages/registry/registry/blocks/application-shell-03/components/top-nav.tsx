"use client";

import { NAV } from "#/blocks/application-shell-03/data";
import { NavigationMenu } from "#/ui/navigation-menu";

// The header's navigation, from 42rem: a link per page, and a menu for the
// pages under Projects and Reports, each with a line on what it is. The
// current page is the active link (`aria-current="page"`); choosing a page
// in a menu closes it.
export function TopNav({
    current,
    onNavigate,
}: {
    current: string;
    onNavigate: (page: string) => void;
}) {
    const go = (page: string) => (event: { preventDefault(): void }) => {
        event.preventDefault();
        onNavigate(page);
    };
    return (
        <NavigationMenu.Root aria-label="Main">
            <NavigationMenu.List>
                {NAV.map((entry) =>
                    entry.kind === "link" ? (
                        <NavigationMenu.Item key={entry.page.id}>
                            <NavigationMenu.Link
                                href={`#${entry.page.id}`}
                                active={entry.page.id === current}
                                aria-current={
                                    entry.page.id === current
                                        ? "page"
                                        : undefined
                                }
                                onClick={go(entry.page.id)}
                                className="px-3"
                            >
                                {entry.page.title}
                            </NavigationMenu.Link>
                        </NavigationMenu.Item>
                    ) : (
                        <NavigationMenu.Item key={entry.label}>
                            <NavigationMenu.Trigger>
                                {entry.label}
                            </NavigationMenu.Trigger>
                            <NavigationMenu.Content>
                                <ul className="grid w-72 gap-1 p-1">
                                    {entry.pages.map((page) => (
                                        <li
                                            key={page.id}
                                            className="flex flex-col gap-0.5 p-2"
                                        >
                                            <NavigationMenu.Link
                                                href={`#${page.id}`}
                                                closeOnClick
                                                active={page.id === current}
                                                aria-current={
                                                    page.id === current
                                                        ? "page"
                                                        : undefined
                                                }
                                                onClick={go(page.id)}
                                            >
                                                {page.title}
                                            </NavigationMenu.Link>
                                            <p className="text-xs text-palette-accent/85">
                                                {page.description}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </NavigationMenu.Content>
                        </NavigationMenu.Item>
                    ),
                )}
            </NavigationMenu.List>
            <NavigationMenu.Portal>
                <NavigationMenu.Positioner side="bottom" align="start">
                    <NavigationMenu.Popup>
                        <NavigationMenu.Viewport />
                    </NavigationMenu.Popup>
                </NavigationMenu.Positioner>
            </NavigationMenu.Portal>
        </NavigationMenu.Root>
    );
}
