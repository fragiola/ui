<script setup lang="ts">
import type { RowKey } from "@fragiola/data-grid-vue";
import { CircleCheckIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    type HTMLAttributes,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
} from "vue";
import { Text } from "#/atoms/text";
import BulkActions from "#/blocks/data-01/components/bulk-actions.vue";
import DeleteDialog from "#/blocks/data-01/components/delete-dialog.vue";
import { type Filters, NO_FILTERS } from "#/blocks/data-01/components/filters";
import UserDrawer from "#/blocks/data-01/components/user-drawer.vue";
import UsersFilters from "#/blocks/data-01/components/users-filters.vue";
import UsersGrid from "#/blocks/data-01/components/users-grid.vue";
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
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

// The block's toasts: its own manager, handed to its Provider (React reads
// the Provider's from a component inside it).
const toasts = Toast.createToastManager<ToastData>();
const titleId = useId();
// Where the focus lands once a deletion removed what opened it.
const title = useTemplateRef<ComponentPublicInstance>("title");
const users = shallowRef<User[]>(USERS);
const filters = shallowRef<Filters>(NO_FILTERS);
const selected = shallowRef<readonly RowKey[]>([]);
// The drawer: the user edited (`null` adds one), kept while it closes.
const editing = shallowRef<User | null>(null);
const drawerOpen = ref(false);
// The confirmation: the users it deletes.
const deleting = shallowRef<readonly User[]>([]);
const confirmOpen = ref(false);
const deleted = ref(false);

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

const shown = computed(() =>
    users.value.filter((user) => matches(user, filters.value)),
);
// The owner can be neither suspended nor deleted: the bulk actions leave
// them out.
const selectedUsers = computed(() =>
    users.value.filter(
        (user) => selected.value.includes(user.id) && user.role !== "Owner",
    ),
);
const filterKey = computed(() => JSON.stringify(filters.value));
const finalFocus = computed(() =>
    deleted.value ? (title.value?.$el as HTMLElement | undefined) : undefined,
);

const done = (title: string, description: string) =>
    toasts.add({
        title,
        description,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });

function suspend(targets: readonly User[]) {
    const ids = new Set(targets.map((user) => user.id));
    const reactivate =
        targets.length === 1 && targets[0]?.status === "Suspended";
    users.value = users.value.map((user) =>
        ids.has(user.id)
            ? { ...user, status: reactivate ? "Active" : "Suspended" }
            : user,
    );
    done(
        reactivate ? "User reactivated" : "Access suspended",
        ids.size === 1
            ? `${targets[0]?.name} was updated.`
            : `${ids.size} users were updated.`,
    );
}

async function save(draft: UserDraft) {
    await saveUser(draft);
    const edited = editing.value;
    if (edited) {
        users.value = users.value.map((user) =>
            user.id === edited.id ? { ...user, ...draft } : user,
        );
        done("User updated", `${draft.name}’s details were saved.`);
    } else {
        users.value = [
            {
                ...draft,
                id: Math.max(0, ...users.value.map((user) => user.id)) + 1,
                status: "Invited",
                lastSeen: null,
            },
            ...users.value,
        ];
        done("Invitation sent", `${draft.name} was invited by email.`);
    }
    drawerOpen.value = false;
}

async function remove() {
    const ids = deleting.value.map((user) => user.id);
    await removeUsers(ids);
    users.value = users.value.filter((user) => !ids.includes(user.id));
    selected.value = selected.value.filter((key) => !ids.includes(Number(key)));
    // What opened the confirmation is gone: the focus goes to the title.
    deleted.value = true;
    confirmOpen.value = false;
    done(
        ids.length === 1 ? "User deleted" : "Users deleted",
        ids.length === 1
            ? `${deleting.value[0]?.name} no longer has access.`
            : `${ids.length} users no longer have access.`,
    );
}

function drawerChange(open: boolean) {
    // Only the trigger opens it this way: an empty draft.
    if (open) editing.value = null;
    drawerOpen.value = open;
}

function filtersChange(next: Filters) {
    // A selection never reaches rows the filters hide.
    filters.value = next;
    selected.value = [];
}

function confirmDelete(targets: readonly User[]) {
    deleting.value = targets;
    deleted.value = false;
    confirmOpen.value = true;
}

function edit(user: User) {
    editing.value = user;
    drawerOpen.value = true;
}
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            :class="
                cn(
                    'palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6',
                    props.class,
                )
            "
        >
            <header class="flex flex-wrap items-end justify-between gap-4">
                <div class="flex flex-col gap-1">
                    <Text.Heading :id="titleId" ref="title" tabindex="-1" class="outline-none">Users</Text.Heading>
                    <p class="text-sm text-palette-accent/85">{{
                        shown.length === users.length
                            ? `${users.length} people in the workspace.`
                            : `${shown.length} of ${users.length} people match.`
                    }}</p>
                </div>
                <UserDrawer
                    :open="drawerOpen"
                    :user="editing"
                    :users="users"
                    @save="save"
                    @update:open="drawerChange"
                />
            </header>
            <UsersFilters :filters="filters" @change="filtersChange" />
            <BulkActions
                v-if="selected.length > 0"
                :count="selected.length"
                :disabled="selectedUsers.length === 0"
                @suspend="suspend(selectedUsers)"
                @delete="confirmDelete(selectedUsers)"
                @clear="selected = []"
            />
            <UsersGrid
                :users="shown"
                :filter-key="filterKey"
                :selected="selected"
                :labelled-by="titleId"
                @selected-change="(keys: readonly RowKey[]) => (selected = keys)"
                @edit="edit"
                @delete="(user: User) => confirmDelete([user])"
                @suspend="(user: User) => suspend([user])"
            />
            <DeleteDialog
                :open="confirmOpen"
                :users="deleting"
                @confirm="remove"
                :final-focus="finalFocus"
                @update:open="(open: boolean) => (confirmOpen = open)"
            />
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
