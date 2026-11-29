"use client";

import { ChevronRightIcon } from "lucide-react";
import { useEffect, useId, useState } from "react";
import {
    GROUPS,
    type NavGroup,
    type NavItem,
    pageOf,
} from "#/blocks/application-shell-02/data";
import { cn } from "#/lib/cn";
import { Sidebar, useSidebar } from "#/ui/sidebar";

// The sidebar's pages, two levels deep: a group folds from its label, and
// an item with pages under it opens them from its button. Each fold is a
// button with `aria-expanded` that controls the list it shows, so the
// keyboard and a screen reader reach it like any disclosure. Going to a
// page from elsewhere (the command search) unfolds the way to it. In the
// drawer, choosing a page closes it.

const chevron = (open: boolean) =>
    cn(
        "ms-auto transition-transform motion-reduce:transition-none rtl:-scale-x-100",
        open && "rotate-90 rtl:-rotate-90",
    );

export function NavGroups({
    current,
    onNavigate,
}: {
    current: string;
    onNavigate: (page: string) => void;
}) {
    const { isMobile, setOpenMobile } = useSidebar();
    const [open, setOpen] = useState<ReadonlySet<string>>(() => {
        const { item, group } = pageOf(current);
        return new Set(GROUPS.map((each) => each.id).concat(item.id, group.id));
    });
    // A page chosen elsewhere: its group and its item unfold.
    useEffect(() => {
        const { item, group } = pageOf(current);
        setOpen((ids) =>
            ids.has(item.id) && ids.has(group.id)
                ? ids
                : new Set([...ids, item.id, group.id]),
        );
    }, [current]);
    const toggle = (id: string) =>
        setOpen((ids) => {
            const next = new Set(ids);
            if (!next.delete(id)) next.add(id);
            return next;
        });
    const go = (page: string) => {
        onNavigate(page);
        if (isMobile) setOpenMobile(false);
    };
    return (
        <nav aria-label="Main" className="flex flex-col gap-2">
            {GROUPS.map((group) => (
                <Group
                    key={group.id}
                    group={group}
                    open={open}
                    current={current}
                    onToggle={toggle}
                    onNavigate={go}
                />
            ))}
        </nav>
    );
}

function Group({
    group,
    open,
    current,
    onToggle,
    onNavigate,
}: {
    group: NavGroup;
    open: ReadonlySet<string>;
    current: string;
    onToggle: (id: string) => void;
    onNavigate: (page: string) => void;
}) {
    const listId = useId();
    const expanded = open.has(group.id);
    return (
        <Sidebar.Group>
            <Sidebar.GroupLabel
                render={<button type="button" />}
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() => onToggle(group.id)}
            >
                {group.label}
                <ChevronRightIcon className={chevron(expanded)} />
            </Sidebar.GroupLabel>
            <Sidebar.GroupContent id={listId} hidden={!expanded}>
                <Sidebar.Menu>
                    {group.items.map((item) => (
                        <Item
                            key={item.id}
                            item={item}
                            open={open.has(item.id)}
                            current={current}
                            onToggle={onToggle}
                            onNavigate={onNavigate}
                        />
                    ))}
                </Sidebar.Menu>
            </Sidebar.GroupContent>
        </Sidebar.Group>
    );
}

function Item({
    item,
    open,
    current,
    onToggle,
    onNavigate,
}: {
    item: NavItem;
    open: boolean;
    current: string;
    onToggle: (id: string) => void;
    onNavigate: (page: string) => void;
}) {
    const listId = useId();
    if (!item.pages) {
        return (
            <Sidebar.MenuItem>
                <Sidebar.MenuButton
                    isActive={item.id === current}
                    aria-current={item.id === current ? "page" : undefined}
                    onClick={() => onNavigate(item.id)}
                >
                    <item.icon />
                    <span>{item.title}</span>
                </Sidebar.MenuButton>
            </Sidebar.MenuItem>
        );
    }
    return (
        <Sidebar.MenuItem>
            <Sidebar.MenuButton
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => onToggle(item.id)}
            >
                <item.icon />
                <span>{item.title}</span>
                <ChevronRightIcon className={chevron(open)} />
            </Sidebar.MenuButton>
            <Sidebar.MenuSub id={listId} hidden={!open}>
                {item.pages.map((page) => (
                    <Sidebar.MenuSubItem key={page.id}>
                        <Sidebar.MenuSubButton
                            render={<button type="button" />}
                            isActive={page.id === current}
                            aria-current={
                                page.id === current ? "page" : undefined
                            }
                            onClick={() => onNavigate(page.id)}
                        >
                            <span>{page.title}</span>
                        </Sidebar.MenuSubButton>
                    </Sidebar.MenuSubItem>
                ))}
            </Sidebar.MenuSub>
        </Sidebar.MenuItem>
    );
}
