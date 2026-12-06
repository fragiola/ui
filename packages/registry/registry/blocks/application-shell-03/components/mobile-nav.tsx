"use client";

import { MenuIcon } from "lucide-react";
import { useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { NAV } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { Drawer } from "#/ui/drawer";
import { Tooltip } from "#/ui/tooltip";

// The navigation on a narrow page (under 42rem): a menu button in the
// header opens a drawer from the top edge (the block axis, the same in
// either reading direction) with every page, the menus' pages under their
// label. Choosing one goes there and closes
// the drawer, which gives the focus back to the button.
export function MobileNav({
    current,
    onNavigate,
}: {
    current: string;
    onNavigate: (page: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const link = (id: string, title: string) => (
        <li key={id}>
            <button
                type="button"
                aria-current={id === current ? "page" : undefined}
                onClick={() => {
                    onNavigate(id);
                    setOpen(false);
                }}
                className={foundation.hover({
                    class: [
                        foundation.current(),
                        foundation.focusInset(),
                        "flex h-9 w-full items-center rounded-md px-3 text-start text-sm text-palette-accent/85",
                    ],
                })}
            >
                {title}
            </button>
        </li>
    );
    return (
        <Tooltip.Root>
            <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="up">
                <Drawer.Trigger
                    render={
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    variant="icon"
                                    shape="square"
                                />
                            }
                        />
                    }
                    aria-label="Open navigation"
                >
                    <MenuIcon />
                </Drawer.Trigger>
                <Drawer.Portal>
                    <Drawer.Backdrop />
                    <Drawer.Viewport side="up">
                        <Drawer.Popup side="up">
                            <Drawer.Content>
                                <Drawer.Header>
                                    <Drawer.Title>Navigation</Drawer.Title>
                                    <Drawer.Description className="sr-only">
                                        Every page of the app.
                                    </Drawer.Description>
                                </Drawer.Header>
                                <Drawer.Body>
                                    <nav aria-label="Main">
                                        <ul className="flex flex-col gap-1">
                                            {NAV.map((entry) =>
                                                entry.kind === "link" ? (
                                                    link(
                                                        entry.page.id,
                                                        entry.page.title,
                                                    )
                                                ) : (
                                                    <li
                                                        key={entry.label}
                                                        className="flex flex-col gap-1 pt-2"
                                                    >
                                                        <span className="px-3 text-xs font-medium text-palette-accent/85">
                                                            {entry.label}
                                                        </span>
                                                        <ul className="flex flex-col gap-1">
                                                            {entry.pages.map(
                                                                (page) =>
                                                                    link(
                                                                        page.id,
                                                                        page.title,
                                                                    ),
                                                            )}
                                                        </ul>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </nav>
                                </Drawer.Body>
                            </Drawer.Content>
                        </Drawer.Popup>
                    </Drawer.Viewport>
                </Drawer.Portal>
            </Drawer.Root>
            <Tooltip.Content>Open navigation</Tooltip.Content>
        </Tooltip.Root>
    );
}
