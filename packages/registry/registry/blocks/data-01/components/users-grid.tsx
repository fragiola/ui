"use client";

import type { Column, RowKey } from "@fragiola/data-grid-react";
import { useLocalRows } from "@fragiola/data-grid-react/local";
import { navigation } from "@fragiola/data-grid-react/navigation";
import { pagination } from "@fragiola/data-grid-react/pagination";
import { rowSelection } from "@fragiola/data-grid-react/row-selection";
import { sorting } from "@fragiola/data-grid-react/sorting";
import { useEffect, useMemo, useRef } from "react";
import { Badge } from "#/atoms/badge";
import { UserActions } from "#/blocks/data-01/components/user-actions";
import type { Status, User } from "#/blocks/data-01/data";
import { Avatar } from "#/ui/avatar";
import { DataGrid } from "#/ui/data-grid";

// Made once: a grid installs its features when it mounts. The rows (the
// entry searched and filtered them) are sorted and paged in memory by the
// package's `useLocalRows`; a check box column comes first.
const features = [navigation(), sorting(), rowSelection(), pagination()];

const TONES: Record<Status, string> = {
    Active: "palette-green",
    Invited: "palette-blue",
    Suspended: "palette-neutral",
};

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

// Minutes since a user was seen, in words: "now", "5 minutes ago",
// "yesterday", "last week".
function lastSeen(minutes: number | null): string {
    if (minutes === null) return "Never";
    if (minutes < 60) return relative.format(-minutes, "minute");
    if (minutes < 1440)
        return relative.format(-Math.round(minutes / 60), "hour");
    if (minutes < 10080)
        return relative.format(-Math.round(minutes / 1440), "day");
    return relative.format(-Math.round(minutes / 10080), "week");
}

const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

// The users, a page at a time, with a check box per row ("select all"
// covers the page) and each row's actions menu at the end. The grid
// scrolls inside itself, never the page: at 375px it scrolls sideways
// inside its own frame. A new search or filter
// (`filterKey`) goes back to the first page.
export function UsersGrid({
    users,
    filterKey,
    selected,
    onSelectedChange,
    onEdit,
    onDelete,
    onSuspend,
    labelledBy,
}: {
    users: readonly User[];
    filterKey: string;
    selected: readonly RowKey[];
    onSelectedChange: (keys: readonly RowKey[]) => void;
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    onSuspend: (user: User) => void;
    labelledBy: string;
}) {
    // The same columns between renders, as the Root wants them: a row's
    // menu reads the latest handlers through a ref.
    const handlers = useRef({ onEdit, onDelete, onSuspend });
    handlers.current = { onEdit, onDelete, onSuspend };
    const columns = useMemo<Column<User>[]>(
        () => [
            {
                key: "name",
                name: "Name",
                width: 220,
                sortable: true,
                renderCell: ({ row }) => (
                    <span className="flex items-center gap-2">
                        <Avatar.Root aria-hidden="true" className="size-6">
                            <Avatar.Fallback className="text-xs">
                                {initials(row.name)}
                            </Avatar.Fallback>
                        </Avatar.Root>
                        <span className="font-medium">{row.name}</span>
                    </span>
                ),
            },
            {
                key: "email",
                name: "Email",
                width: 290,
                flex: 1,
                sortable: true,
            },
            { key: "role", name: "Role", width: 120, sortable: true },
            {
                key: "status",
                name: "Status",
                width: 130,
                sortable: true,
                renderCell: ({ row }) => (
                    <Badge className={TONES[row.status]}>{row.status}</Badge>
                ),
            },
            {
                key: "lastSeen",
                name: "Last active",
                width: 150,
                sortable: true,
                renderCell: ({ row }) => lastSeen(row.lastSeen),
            },
            {
                key: "actions",
                name: "",
                width: 72,
                renderHeaderCell: () => (
                    <span className="sr-only">Actions</span>
                ),
                renderCell: ({ row }) => (
                    <UserActions
                        user={row}
                        onEdit={(user) => handlers.current.onEdit(user)}
                        onDelete={(user) => handlers.current.onDelete(user)}
                        onSuspend={(user) => handlers.current.onSuspend(user)}
                    />
                ),
            },
        ],
        [],
    );
    const local = useLocalRows(users, columns, { features, pageSize: 10 });
    const firstPage = local.page.first;
    const filtered = useRef(filterKey);
    useEffect(() => {
        if (filtered.current === filterKey) return;
        filtered.current = filterKey;
        firstPage();
    }, [filterKey, firstPage]);
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
            <DataGrid.Template.Simple
                features={features}
                {...local.props}
                columns={columns}
                rowKey={(user) => user.id}
                rowSelection="multiple"
                selectedRowKeys={selected}
                onSelectedRowKeysChange={onSelectedChange}
                aria-labelledby={labelledBy}
                empty="No user matches this search."
                className="min-h-48 flex-1"
            />
        </div>
    );
}
