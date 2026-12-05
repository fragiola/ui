"use client";

import {
    type HeaderCellState,
    useGroupToggle,
} from "@fragiola/pivot-table-react";
import { ChevronRightIcon } from "lucide-react";
import type * as React from "react";
import { Clickable } from "#/atoms/clickable";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// A group header's collapse toggle, on the registry's Clickable: wired by
// the package's `useGroupToggle` (`aria-expanded`, `data-expanded` /
// `data-collapsed`, no tab stop of its own — the table's one stop reaches
// it through its header cell, Enter or Space there — and the click that
// runs `group.toggle`). The tree's chevron, turned while expanded.
//
// Give it the header cell's state (HeaderCell's children function gets
// it) and the header's label, which names it: "Collapse Europe", "Expand
// Europe" — or an `aria-label` of your own. On a row header that is no
// group it keeps the toggle's room, invisible, so labels line up; on a
// column header that is no group it renders nothing.

type ToggleProps = Omit<
    React.ComponentProps<typeof Clickable.Button>,
    "onClick" | "variant" | "size" | "shape" | "children"
> & {
    /** The header cell's state. */
    header: HeaderCellState;
    /** The header's label, which names the toggle. */
    label: string;
};

function Toggle({ header, label, className, ...props }: ToggleProps) {
    if (header.group) {
        return (
            <GroupToggle
                header={header}
                label={label}
                className={className}
                {...props}
            />
        );
    }
    if (header.axis !== "rows") return null;
    return (
        <span
            aria-hidden
            className={cn(pivot.toggleSpace(), className as string)}
        />
    );
}

function GroupToggle({ header, label, className, ...props }: ToggleProps) {
    const toggle = useGroupToggle(header);
    const verb = toggle.state.collapsed ? "Expand" : "Collapse";
    return (
        <Clickable.Button
            variant="icon"
            shape="square"
            size="xs"
            aria-label={`${verb} ${label}`}
            className={cn(pivot.toggle(), className as string)}
            {...props}
            {...toggle.props}
        >
            <ChevronRightIcon aria-hidden />
        </Clickable.Button>
    );
}

export { Toggle, type ToggleProps };
