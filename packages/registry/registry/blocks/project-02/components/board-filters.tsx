"use client";

import { Clickable } from "#/atoms/clickable";
import { type Filters, NO_FILTERS, PEOPLE } from "#/blocks/project-02/data";
import { Avatar } from "#/ui/avatar";
import { Field } from "#/ui/field";
import { SearchField } from "#/ui/search-field";
import { Toggle } from "#/ui/toggle";
import { ToggleGroup } from "#/ui/toggle-group";
import { Tooltip } from "#/ui/tooltip";

// The board's filters: a search over the cards' titles and labels, and
// the people (any of the pressed ones on the card), each a toggle with
// their avatar and their name in a tooltip. A reset while any is set.
export function BoardFilters({
    filters,
    onChange,
}: {
    filters: Filters;
    onChange: (filters: Filters) => void;
}) {
    const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
    const filtered = filters.query !== "" || filters.people.length > 0;
    return (
        <search
            aria-label="Filter cards"
            className="flex flex-wrap items-center gap-2"
        >
            <Field.Row className="w-full @xl:w-64">
                <SearchField.Root
                    value={filters.query}
                    onValueChange={(query) => set({ query })}
                >
                    <SearchField.Icon />
                    <SearchField.Input
                        aria-label="Search cards"
                        placeholder="Search by title or label…"
                    />
                    <SearchField.ClearButton aria-label="Clear search" />
                </SearchField.Root>
            </Field.Row>
            <ToggleGroup
                multiple
                aria-label="Assignees"
                value={[...filters.people]}
                onValueChange={(people: string[]) => set({ people })}
            >
                {PEOPLE.map((person) => (
                    <Tooltip.Root key={person.id}>
                        <Tooltip.Trigger
                            render={
                                <Toggle
                                    value={person.id}
                                    shape="square"
                                    aria-label={person.name}
                                />
                            }
                        >
                            <Avatar.Root aria-hidden="true" className="size-6">
                                <Avatar.Fallback className="text-[0.625rem]">
                                    {person.initials}
                                </Avatar.Fallback>
                            </Avatar.Root>
                        </Tooltip.Trigger>
                        <Tooltip.Content>{person.name}</Tooltip.Content>
                    </Tooltip.Root>
                ))}
            </ToggleGroup>
            {filtered && (
                <Clickable.Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onChange(NO_FILTERS)}
                >
                    Reset
                </Clickable.Button>
            )}
        </search>
    );
}
