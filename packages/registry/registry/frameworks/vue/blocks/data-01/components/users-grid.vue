<script setup lang="ts">
import type { Column, RowKey } from "@fragiola/data-grid-vue";
import { useLocalRows } from "@fragiola/data-grid-vue/local";
import { navigation } from "@fragiola/data-grid-vue/navigation";
import { pagination } from "@fragiola/data-grid-vue/pagination";
import { rowSelection } from "@fragiola/data-grid-vue/row-selection";
import { sorting } from "@fragiola/data-grid-vue/sorting";
import { h, type VNodeChild, watch } from "vue";
import { Badge } from "#/atoms/badge";
import UserActions from "#/blocks/data-01/components/user-actions.vue";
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
// inside its own frame. A new search or filter (`filterKey`) goes back to
// the first page. React's callback props are events here (`edit`,
// `delete`, `suspend`, `selectedChange`).
const props = defineProps<{
    users: readonly User[];
    filterKey: string;
    selected: readonly RowKey[];
    labelledBy: string;
}>();
const emit = defineEmits<{
    selectedChange: [keys: readonly RowKey[]];
    edit: [user: User];
    delete: [user: User];
    suspend: [user: User];
}>();

// The same columns between renders, as the Root wants them: a row's menu
// emits through `emit`, which never changes.
const columns: Column<User, VNodeChild>[] = [
    {
        key: "name",
        name: "Name",
        width: 220,
        sortable: true,
        renderCell: ({ row }) =>
            h("span", { class: "flex items-center gap-2" }, [
                h(
                    Avatar.Root,
                    { "aria-hidden": "true", class: "size-6" },
                    () =>
                        h(Avatar.Fallback, { class: "text-xs" }, () =>
                            initials(row.name),
                        ),
                ),
                h("span", { class: "font-medium" }, row.name),
            ]),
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
        renderCell: ({ row }) =>
            h(Badge, { class: TONES[row.status] }, () => row.status),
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
        renderHeaderCell: () => h("span", { class: "sr-only" }, "Actions"),
        renderCell: ({ row }) =>
            h(UserActions, {
                user: row,
                onEdit: (user: User) => emit("edit", user),
                onDelete: (user: User) => emit("delete", user),
                onSuspend: (user: User) => emit("suspend", user),
            }),
    },
];

const local = useLocalRows(() => props.users, columns, {
    features,
    pageSize: 10,
});
watch(
    () => props.filterKey,
    () => local.page.first(),
);
</script>

<template>
    <div class="flex min-h-0 flex-1 flex-col gap-2">
        <DataGrid.Template.Simple
            :features="features"
            v-bind="local.props"
            :columns="columns"
            :row-key="(user: User) => user.id"
            row-selection="multiple"
            :selected-row-keys="props.selected"
            :aria-labelledby="props.labelledBy"
            empty="No user matches this search."
            class="min-h-48 flex-1"
            @selected-row-keys-change="(keys: readonly RowKey[]) => emit('selectedChange', keys)"
        />
    </div>
</template>
