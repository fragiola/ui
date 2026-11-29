"use client";

import type { RowKey } from "@fragiola/data-grid-react";
import { CircleCheckIcon } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { BulkActions } from "#/blocks/data-01/components/bulk-actions";
import { DeleteDialog } from "#/blocks/data-01/components/delete-dialog";
import { UserDrawer } from "#/blocks/data-01/components/user-drawer";
import {
    type Filters,
    NO_FILTERS,
    UsersFilters,
} from "#/blocks/data-01/components/users-filters";
import { UsersGrid } from "#/blocks/data-01/components/users-grid";
import {
    removeUsers,
    saveUser,
    USERS,
    type User,
    type UserDraft,
} from "#/blocks/data-01/data";
import { cn } from "#/lib/cn";
import { Toast, type ToastData } from "#/ui/toast";

// Data 01 — users management: a Data Grid of the workspace's users with a
// search and role and status filters above it, a check box per row and a
// bulk action bar while rows are selected, each row's actions menu (edit
// in a drawer, suspend, delete behind a confirmation), sorting and pages.
// Everything runs on the fixtures in `data.ts`; each change ends in a
// toast. Mount it in the app's users route: it fills the height it is
// given and the grid scrolls inside itself.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Data01({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
                    className,
                )}
            >
                <UsersManagement />
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

const matches = (user: User, { query, role, status }: Filters) => {
    const text = query.trim().toLowerCase();
    return (
        (role === "all" || user.role === role) &&
        (status === "all" || user.status === status) &&
        (!text ||
            user.name.toLowerCase().includes(text) ||
            user.email.includes(text))
    );
};

function UsersManagement() {
    const toasts = Toast.useToastManager<ToastData>();
    const titleId = useId();
    // Where the focus lands once a deletion removed what opened it.
    const title = useRef<HTMLHeadingElement>(null);
    const [users, setUsers] = useState(USERS);
    const [filters, setFilters] = useState(NO_FILTERS);
    const [selected, setSelected] = useState<readonly RowKey[]>([]);
    // The drawer: the user edited (`null` adds one), kept while it closes.
    const [editing, setEditing] = useState<User | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    // The confirmation: the users it deletes.
    const [deleting, setDeleting] = useState<readonly User[]>([]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleted, setDeleted] = useState(false);

    const shown = useMemo(
        () => users.filter((user) => matches(user, filters)),
        [users, filters],
    );
    // The owner can be neither suspended nor deleted: the bulk actions
    // leave them out.
    const selectedUsers = users.filter(
        (user) => selected.includes(user.id) && user.role !== "Owner",
    );

    const done = (title: string, description: string) =>
        toasts.add({
            title,
            description,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });

    const suspend = (targets: readonly User[]) => {
        const ids = new Set(targets.map((user) => user.id));
        const reactivate =
            targets.length === 1 && targets[0]?.status === "Suspended";
        setUsers((all) =>
            all.map((user) =>
                ids.has(user.id)
                    ? {
                          ...user,
                          status: reactivate ? "Active" : "Suspended",
                      }
                    : user,
            ),
        );
        done(
            reactivate ? "User reactivated" : "Access suspended",
            ids.size === 1
                ? `${targets[0]?.name} was updated.`
                : `${ids.size} users were updated.`,
        );
    };

    async function save(draft: UserDraft) {
        await saveUser(draft);
        if (editing) {
            setUsers((all) =>
                all.map((user) =>
                    user.id === editing.id ? { ...user, ...draft } : user,
                ),
            );
            done("User updated", `${draft.name}’s details were saved.`);
        } else {
            setUsers((all) => [
                {
                    ...draft,
                    id: Math.max(0, ...all.map((user) => user.id)) + 1,
                    status: "Invited",
                    lastSeen: null,
                },
                ...all,
            ]);
            done("Invitation sent", `${draft.name} was invited by email.`);
        }
        setDrawerOpen(false);
    }

    async function remove() {
        const ids = deleting.map((user) => user.id);
        await removeUsers(ids);
        setUsers((all) => all.filter((user) => !ids.includes(user.id)));
        setSelected((keys) => keys.filter((key) => !ids.includes(Number(key))));
        // What opened the confirmation is gone: the focus goes to the title.
        setDeleted(true);
        setConfirmOpen(false);
        done(
            ids.length === 1 ? "User deleted" : "Users deleted",
            ids.length === 1
                ? `${deleting[0]?.name} no longer has access.`
                : `${ids.length} users no longer have access.`,
        );
    }

    return (
        <>
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <Text.Heading
                        id={titleId}
                        ref={title}
                        tabIndex={-1}
                        className="outline-none"
                    >
                        Users
                    </Text.Heading>
                    <p className="text-sm text-palette-accent/85">
                        {shown.length === users.length
                            ? `${users.length} people in the workspace.`
                            : `${shown.length} of ${users.length} people match.`}
                    </p>
                </div>
                <UserDrawer
                    open={drawerOpen}
                    user={editing}
                    users={users}
                    onOpenChange={(open) => {
                        // Only the trigger opens it this way: an empty draft.
                        if (open) setEditing(null);
                        setDrawerOpen(open);
                    }}
                    onSave={save}
                />
            </header>
            <UsersFilters
                filters={filters}
                onChange={(next) => {
                    // A selection never reaches rows the filters hide.
                    setFilters(next);
                    setSelected([]);
                }}
            />
            {selected.length > 0 && (
                <BulkActions
                    count={selected.length}
                    disabled={selectedUsers.length === 0}
                    onSuspend={() => suspend(selectedUsers)}
                    onDelete={() => {
                        setDeleting(selectedUsers);
                        setDeleted(false);
                        setConfirmOpen(true);
                    }}
                    onClear={() => setSelected([])}
                />
            )}
            <UsersGrid
                users={shown}
                filterKey={JSON.stringify(filters)}
                selected={selected}
                onSelectedChange={setSelected}
                onEdit={(user) => {
                    setEditing(user);
                    setDrawerOpen(true);
                }}
                onDelete={(user) => {
                    setDeleting([user]);
                    setDeleted(false);
                    setConfirmOpen(true);
                }}
                onSuspend={(user) => suspend([user])}
                labelledBy={titleId}
            />
            <DeleteDialog
                open={confirmOpen}
                users={deleting}
                onOpenChange={setConfirmOpen}
                onConfirm={remove}
                finalFocus={deleted ? title : undefined}
            />
        </>
    );
}
