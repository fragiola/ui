"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import { TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Sidebar } from "#/ui/sidebar";

// The team at the top of the column, and the menu that switches it: a
// radio group, so the menu says which team is current. The page beside the
// sidebar follows (its breadcrumb starts with the team).
export function TeamSwitcher({
    team,
    onChange,
}: {
    team: Team;
    onChange: (team: Team) => void;
}) {
    return (
        <Sidebar.Menu>
            <Sidebar.MenuItem>
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger
                        render={<Sidebar.MenuButton size="lg" />}
                        aria-label={`${team.name}, switch team`}
                    >
                        <TeamMark team={team} />
                        <span className="flex min-w-0 flex-col leading-tight">
                            <span className="truncate font-medium text-palette-contrast">
                                {team.name}
                            </span>
                            <span className="truncate text-xs">
                                {team.plan}
                            </span>
                        </span>
                        <ChevronsUpDownIcon className="ms-auto" />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content align="start">
                        <DropdownMenu.Group>
                            <DropdownMenu.Label>Teams</DropdownMenu.Label>
                            <DropdownMenu.RadioGroup
                                value={team.id}
                                onValueChange={(id) => {
                                    const next = TEAMS.find(
                                        (option) => option.id === id,
                                    );
                                    if (next) onChange(next);
                                }}
                            >
                                {TEAMS.map((option) => (
                                    <DropdownMenu.RadioItem
                                        key={option.id}
                                        value={option.id}
                                    >
                                        {option.name}
                                    </DropdownMenu.RadioItem>
                                ))}
                            </DropdownMenu.RadioGroup>
                        </DropdownMenu.Group>
                    </DropdownMenu.Content>
                </DropdownMenu.Root>
            </Sidebar.MenuItem>
        </Sidebar.Menu>
    );
}

function TeamMark({ team }: { team: Team }) {
    return (
        <span
            aria-hidden="true"
            className="palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base font-semibold text-palette-contrast"
        >
            {team.initial}
        </span>
    );
}
