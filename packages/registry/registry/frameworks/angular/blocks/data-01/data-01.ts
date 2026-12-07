import { Component, computed, input, signal } from "@angular/core";
import type { RowKey } from "@fragiola/data-grid-angular";
import { LucideCircleCheck } from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import { BulkActions } from "#/blocks/data-01/components/bulk-actions";
import { DeleteDialog } from "#/blocks/data-01/components/delete-dialog";
import { type Filters, NO_FILTERS } from "#/blocks/data-01/components/filters";
import { UserDrawer } from "#/blocks/data-01/components/user-drawer";
import { UsersFilters } from "#/blocks/data-01/components/users-filters";
import { UsersGrid } from "#/blocks/data-01/components/users-grid";
import {
    removeUsers,
    saveUser,
    USERS,
    type User,
    type UserDraft,
} from "#/blocks/data-01/data";
import { cn } from "#/lib/cn";
import { createToastManager, TOAST } from "#/ui/toast";

// Data 01 — users management: a Data Grid of the workspace's users with a
// search and role and status filters above it, a check box per row and a
// bulk action bar while rows are selected, each row's actions menu (edit
// in a drawer, suspend, delete behind a confirmation), sorting and pages.
// Everything runs on the fixtures in `data.ts`; each change ends in a
// toast. Mount it in the app's users route: it fills the height it is
// given and the grid scrolls inside itself.
//
// A component on the consumer's element (`<div fuiData01>`), the block's
// root; its one input is `class`, the palette channel
// (`palette-surface-blue`). The block's toasts are its own queue, given to
// its Provider (React's UsersManagement sits inside the Provider and reads
// it with `useToastManager`; here the root is that component).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the title's id, per block. */
let ids = 0;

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

@Component({
    selector: "[fuiData01]",
    imports: [
        TEXT,
        TOAST,
        BulkActions,
        DeleteDialog,
        UserDrawer,
        UsersFilters,
        UsersGrid,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <header [class]="header">
                <!-- #heading: where the focus lands once a deletion removed what opened it -->
                <div [class]="intro">
                    <h1 #heading fuiTextHeading [id]="titleId" tabindex="-1" [class]="titleClass">Users</h1>
                    <p [class]="secondary">{{ summary() }}</p>
                </div>
                <div
                    fuiUserDrawer
                    [open]="drawerOpen()"
                    [user]="editing()"
                    [users]="users()"
                    [save]="save"
                    (openChange)="drawerChange($event)"
                ></div>
            </header>
            <div fuiUsersFilters [filters]="filters()" (change)="filtersChange($event)"></div>
            @if (selected().length > 0) {
                <div
                    fuiBulkActions
                    [count]="selected().length"
                    [disabled]="selectedUsers().length === 0"
                    (suspend)="suspend(selectedUsers())"
                    (delete)="confirmDelete(selectedUsers())"
                    (clear)="selected.set([])"
                ></div>
            }
            <div
                fuiUsersGrid
                [users]="shown()"
                [filterKey]="filterKey()"
                [selected]="selected()"
                [labelledBy]="titleId"
                (selectedChange)="selected.set($event)"
                (edit)="edit($event)"
                (delete)="confirmDelete([$event])"
                (suspend)="suspend([$event])"
            ></div>
            <div
                fuiDeleteDialog
                [open]="confirmOpen()"
                [users]="deleting()"
                [confirm]="remove"
                [finalFocus]="deleted() ? heading : undefined"
                (openChange)="confirmOpen.set($event)"
            ></div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Data01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-end justify-between gap-4";
    protected readonly intro = "flex flex-col gap-1";
    protected readonly titleClass = "outline-none";
    protected readonly secondary = "text-sm text-palette-accent/85";

    // Untyped: the Provider's [toastManager] takes a ToastManager<unknown>,
    // which a createToastManager<ToastData>() is not assignable to.
    protected readonly toasts = createToastManager();
    protected readonly titleId = `data-01-title-${ids++}`;
    protected readonly users = signal<User[]>(USERS);
    protected readonly filters = signal<Filters>(NO_FILTERS);
    protected readonly selected = signal<readonly RowKey[]>([]);
    // The drawer: the user edited (`null` adds one), kept while it closes.
    protected readonly editing = signal<User | null>(null);
    protected readonly drawerOpen = signal(false);
    // The confirmation: the users it deletes.
    protected readonly deleting = signal<readonly User[]>([]);
    protected readonly confirmOpen = signal(false);
    protected readonly deleted = signal(false);

    protected readonly shown = computed(() =>
        this.users().filter((user) => matches(user, this.filters())),
    );
    // The owner can be neither suspended nor deleted: the bulk actions
    // leave them out.
    protected readonly selectedUsers = computed(() => {
        const selected = this.selected();
        return this.users().filter(
            (user) => selected.includes(user.id) && user.role !== "Owner",
        );
    });
    protected readonly filterKey = computed(() =>
        JSON.stringify(this.filters()),
    );
    protected readonly summary = computed(() => {
        const shown = this.shown().length;
        const all = this.users().length;
        return shown === all
            ? `${all} people in the workspace.`
            : `${shown} of ${all} people match.`;
    });

    private done(title: string, description: string): void {
        this.toasts.add({
            title,
            description,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    protected suspend(targets: readonly User[]): void {
        const ids = new Set(targets.map((user) => user.id));
        const reactivate =
            targets.length === 1 && targets[0]?.status === "Suspended";
        this.users.update((all) =>
            all.map((user) =>
                ids.has(user.id)
                    ? {
                          ...user,
                          status: reactivate ? "Active" : "Suspended",
                      }
                    : user,
            ),
        );
        this.done(
            reactivate ? "User reactivated" : "Access suspended",
            ids.size === 1
                ? `${targets[0]?.name} was updated.`
                : `${ids.size} users were updated.`,
        );
    }

    // Function inputs of the drawer and the confirmation: they wait on them.
    protected readonly save = async (draft: UserDraft): Promise<void> => {
        await saveUser(draft);
        const edited = this.editing();
        if (edited) {
            this.users.update((all) =>
                all.map((user) =>
                    user.id === edited.id ? { ...user, ...draft } : user,
                ),
            );
            this.done("User updated", `${draft.name}’s details were saved.`);
        } else {
            this.users.update((all) => [
                {
                    ...draft,
                    id: Math.max(0, ...all.map((user) => user.id)) + 1,
                    status: "Invited",
                    lastSeen: null,
                },
                ...all,
            ]);
            this.done("Invitation sent", `${draft.name} was invited by email.`);
        }
        this.drawerOpen.set(false);
    };

    protected readonly remove = async (): Promise<void> => {
        const deleting = this.deleting();
        const ids = deleting.map((user) => user.id);
        await removeUsers(ids);
        this.users.update((all) =>
            all.filter((user) => !ids.includes(user.id)),
        );
        this.selected.update((keys) =>
            keys.filter((key) => !ids.includes(Number(key))),
        );
        // What opened the confirmation is gone: the focus goes to the title.
        this.deleted.set(true);
        this.confirmOpen.set(false);
        this.done(
            ids.length === 1 ? "User deleted" : "Users deleted",
            ids.length === 1
                ? `${deleting[0]?.name} no longer has access.`
                : `${ids.length} users no longer have access.`,
        );
    };

    protected drawerChange(open: boolean): void {
        // Only the trigger opens it this way: an empty draft.
        if (open) this.editing.set(null);
        this.drawerOpen.set(open);
    }

    protected filtersChange(next: Filters): void {
        // A selection never reaches rows the filters hide.
        this.filters.set(next);
        this.selected.set([]);
    }

    protected confirmDelete(targets: readonly User[]): void {
        this.deleting.set(targets);
        this.deleted.set(false);
        this.confirmOpen.set(true);
    }

    protected edit(user: User): void {
        this.editing.set(user);
        this.drawerOpen.set(true);
    }
}
