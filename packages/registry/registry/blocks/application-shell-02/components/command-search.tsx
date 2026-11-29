"use client";

import { FileTextIcon, SearchIcon, UsersRoundIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { PAGES, TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { Command } from "#/ui/command";
import { Dialog } from "#/ui/dialog";
import { Kbd } from "#/ui/kbd";

// Search the app from anywhere: the button in the header, or ⌘K / Ctrl+K
// on the page, opens a command palette in a dialog. It finds every page
// (by its title, or the item and group it is under) and every team;
// choosing one goes there and closes the dialog, which gives the focus back
// to where it was.
export function CommandSearch({
    onNavigate,
    onTeam,
}: {
    onNavigate: (page: string) => void;
    onTeam: (team: Team) => void;
}) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setOpen((value) => !value);
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);
    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
                render={<Clickable.Button variant="outline" size="sm" />}
                aria-keyshortcuts="Meta+K Control+K"
            >
                <SearchIcon />
                <span className="hidden @lg:inline">Search…</span>
                <span className="sr-only @lg:hidden">Search</span>
                <Kbd className="hidden @lg:inline-flex">⌘K</Kbd>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Content showClose={false} className="overflow-hidden">
                    <Dialog.Title className="sr-only">Search</Dialog.Title>
                    <Command.Root className="border-0">
                        <Command.Input
                            aria-label="Search pages and teams"
                            placeholder="Go to a page or a team…"
                        />
                        <Command.List>
                            <Command.Group>
                                <Command.GroupLabel>Pages</Command.GroupLabel>
                                {PAGES.map((page) => (
                                    <Command.Item
                                        key={page.id}
                                        value={page.title}
                                        keywords={[
                                            page.item.title,
                                            page.group.label,
                                        ]}
                                        onSelect={() => {
                                            onNavigate(page.id);
                                            setOpen(false);
                                        }}
                                    >
                                        <FileTextIcon />
                                        <span>{page.title}</span>
                                    </Command.Item>
                                ))}
                            </Command.Group>
                            <Command.Group>
                                <Command.GroupLabel>Teams</Command.GroupLabel>
                                {TEAMS.map((team) => (
                                    <Command.Item
                                        key={team.id}
                                        value={`Switch to ${team.name}`}
                                        onSelect={() => {
                                            onTeam(team);
                                            setOpen(false);
                                        }}
                                    >
                                        <UsersRoundIcon />
                                        <span>Switch to {team.name}</span>
                                    </Command.Item>
                                ))}
                            </Command.Group>
                        </Command.List>
                        <Command.Empty>No page or team found.</Command.Empty>
                    </Command.Root>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
