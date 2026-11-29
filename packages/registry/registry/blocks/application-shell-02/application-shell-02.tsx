"use client";

import { ChevronRightIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { CommandSearch } from "#/blocks/application-shell-02/components/command-search";
import { NavGroups } from "#/blocks/application-shell-02/components/nav-groups";
import { TeamSwitcher } from "#/blocks/application-shell-02/components/team-switcher";
import { pageOf, TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Breadcrumb } from "#/ui/breadcrumb";
import { Separator } from "#/ui/separator";
import { Sidebar } from "#/ui/sidebar";

// Application Shell 02 — an inset sidebar: the page is a card on the
// sidebar's raised floor. At the top, the team switcher; below it, groups
// that fold and items that open the pages under them; in the header, the
// breadcrumb and a command search (⌘K or Ctrl+K) that goes to any page or
// team. The sidebar hides from its trigger or Ctrl/⌘+B, and is a drawer
// on a narrow page. The focus moves to the title of the page chosen.
//
// The one prop is `className`, the palette channel of the page card
// (`palette-surface-blue`).
export function ApplicationShell02({ className }: { className?: string }) {
    const [team, setTeam] = useState<Team>(TEAMS[0] as Team);
    const [current, setCurrent] = useState("inbox");
    const page = pageOf(current);
    const content = useRef<HTMLDivElement>(null);
    const shown = useRef(current);
    useEffect(() => {
        if (shown.current === current) return;
        shown.current = current;
        content.current?.querySelector<HTMLElement>("h1")?.focus();
    }, [current]);
    const trail = page.item.pages ? [team.name, page.item.title] : [team.name];
    return (
        <Sidebar.Provider>
            <Sidebar.Root variant="inset">
                <Sidebar.Header>
                    <TeamSwitcher team={team} onChange={setTeam} />
                </Sidebar.Header>
                <Sidebar.Content>
                    <NavGroups current={current} onNavigate={setCurrent} />
                </Sidebar.Content>
            </Sidebar.Root>
            <Sidebar.Inset className={cn("@container", className)}>
                <header className="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3">
                    <Sidebar.Trigger />
                    <Separator orientation="vertical" className="h-4" />
                    <Breadcrumb.Root className="min-w-0 flex-1">
                        <Breadcrumb.List>
                            {trail.map((step, index) => (
                                <Step key={step} first={index === 0}>
                                    {step}
                                </Step>
                            ))}
                            <Breadcrumb.Item>
                                <Breadcrumb.Page>{page.title}</Breadcrumb.Page>
                            </Breadcrumb.Item>
                        </Breadcrumb.List>
                    </Breadcrumb.Root>
                    <CommandSearch onNavigate={setCurrent} onTeam={setTeam} />
                </header>
                <div
                    ref={content}
                    className="flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6"
                >
                    <div className="flex flex-col gap-1">
                        <Text.Heading tabIndex={-1} className="outline-none">
                            {page.title}
                        </Text.Heading>
                        <p className="text-sm text-palette-accent/85">
                            {team.name} · {page.group.label}
                        </p>
                    </div>
                    <div className="grid gap-4 @xl:grid-cols-3">
                        <div
                            className={foundation.panel({
                                class: "aspect-video",
                            })}
                        />
                        <div
                            className={foundation.panel({
                                class: "aspect-video",
                            })}
                        />
                        <div
                            className={foundation.panel({
                                class: "aspect-video",
                            })}
                        />
                    </div>
                    <div
                        className={foundation.panel({
                            class: "min-h-64 flex-1",
                        })}
                    />
                </div>
            </Sidebar.Inset>
        </Sidebar.Provider>
    );
}

// A step of the breadcrumb before the page: plain text (the team, the item
// the page is under) and its separator. On a phone only the page is shown.
function Step({ first, children }: { first: boolean; children: string }) {
    const narrow = first ? "hidden @md:inline-flex" : undefined;
    return (
        <>
            <Breadcrumb.Item className={narrow}>{children}</Breadcrumb.Item>
            <Breadcrumb.Separator className={narrow}>
                <ChevronRightIcon className="rtl:-scale-x-100" />
            </Breadcrumb.Separator>
        </>
    );
}
