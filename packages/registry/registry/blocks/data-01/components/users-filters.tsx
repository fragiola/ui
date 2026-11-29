"use client";

import { Clickable } from "#/atoms/clickable";
import { ROLES, STATUSES } from "#/blocks/data-01/data";
import { Field } from "#/ui/field";
import { SearchField } from "#/ui/search-field";
import { Select } from "#/ui/select";

export type Filters = { query: string; role: string; status: string };

export const NO_FILTERS: Filters = { query: "", role: "all", status: "all" };

const ROLE_ITEMS = {
    all: "All roles",
    ...Object.fromEntries(ROLES.map((role) => [role, role])),
};
const STATUS_ITEMS = {
    all: "All statuses",
    ...Object.fromEntries(STATUSES.map((status) => [status, status])),
};

// The search (a name or an email) and the role and status filters above
// the grid, with a reset while any of them is set. One row once the block
// is 36rem wide; narrower, the search takes the full width and the selects
// share the next.
export function UsersFilters({
    filters,
    onChange,
}: {
    filters: Filters;
    onChange: (filters: Filters) => void;
}) {
    const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
    const filtered =
        filters.query !== "" ||
        filters.role !== NO_FILTERS.role ||
        filters.status !== NO_FILTERS.status;
    return (
        <search
            aria-label="Filter users"
            className="flex flex-wrap items-center gap-2"
        >
            <Field.Row className="w-full @xl:w-64">
                <SearchField.Root
                    value={filters.query}
                    onValueChange={(query) => set({ query })}
                >
                    <SearchField.Icon />
                    <SearchField.Input
                        aria-label="Search users"
                        placeholder="Search by name or email…"
                    />
                    <SearchField.ClearButton aria-label="Clear search" />
                </SearchField.Root>
            </Field.Row>
            <Select.Root
                items={ROLE_ITEMS}
                value={filters.role}
                onValueChange={(role) => set({ role: String(role) })}
            >
                <Select.Trigger
                    aria-label="Role"
                    className="w-36 flex-1 @xl:flex-none"
                >
                    <Select.Value />
                </Select.Trigger>
                <Select.Content>
                    {Object.entries(ROLE_ITEMS).map(([value, label]) => (
                        <Select.Item key={value} value={value}>
                            {label}
                        </Select.Item>
                    ))}
                </Select.Content>
            </Select.Root>
            <Select.Root
                items={STATUS_ITEMS}
                value={filters.status}
                onValueChange={(status) => set({ status: String(status) })}
            >
                <Select.Trigger
                    aria-label="Status"
                    className="w-36 flex-1 @xl:flex-none"
                >
                    <Select.Value />
                </Select.Trigger>
                <Select.Content>
                    {Object.entries(STATUS_ITEMS).map(([value, label]) => (
                        <Select.Item key={value} value={value}>
                            {label}
                        </Select.Item>
                    ))}
                </Select.Content>
            </Select.Root>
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
