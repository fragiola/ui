<script setup lang="ts">
import { computed } from "vue";
import { Clickable } from "#/atoms/clickable";
import { type Filters, NO_FILTERS } from "#/blocks/data-01/components/filters";
import { ROLES, STATUSES } from "#/blocks/data-01/data";
import { Field } from "#/ui/field";
import { SearchField } from "#/ui/search-field";
import { Select } from "#/ui/select";

const ROLE_ITEMS: Record<string, string> = {
    all: "All roles",
    ...Object.fromEntries(ROLES.map((role) => [role, role])),
};
const STATUS_ITEMS: Record<string, string> = {
    all: "All statuses",
    ...Object.fromEntries(STATUSES.map((status) => [status, status])),
};

// The search (a name or an email) and the role and status filters above
// the grid, with a reset while any of them is set. One row once the block
// is 36rem wide; narrower, the search takes the full width and the selects
// share the next.
const props = defineProps<{ filters: Filters }>();
const emit = defineEmits<{ change: [filters: Filters] }>();

const set = (patch: Partial<Filters>) =>
    emit("change", { ...props.filters, ...patch });
const filtered = computed(
    () =>
        props.filters.query !== "" ||
        props.filters.role !== NO_FILTERS.role ||
        props.filters.status !== NO_FILTERS.status,
);
</script>

<template>
    <search aria-label="Filter users" class="flex flex-wrap items-center gap-2">
        <Field.Row class="w-full @xl:w-64">
            <SearchField.Root :value="props.filters.query" @update:value="(query: string) => set({ query })">
                <SearchField.Icon />
                <SearchField.Input aria-label="Search users" placeholder="Search by name or email…" />
                <SearchField.ClearButton aria-label="Clear search" />
            </SearchField.Root>
        </Field.Row>
        <Select.Root
            :items="ROLE_ITEMS"
            :value="props.filters.role"
            @update:value="(role: unknown) => set({ role: String(role) })"
        >
            <Select.Trigger aria-label="Role" class="w-36 flex-1 @xl:flex-none">
                <Select.Value />
            </Select.Trigger>
            <Select.Content>
                <Select.Item v-for="(label, value) in ROLE_ITEMS" :key="value" :value="value">{{ label }}</Select.Item>
            </Select.Content>
        </Select.Root>
        <Select.Root
            :items="STATUS_ITEMS"
            :value="props.filters.status"
            @update:value="(status: unknown) => set({ status: String(status) })"
        >
            <Select.Trigger aria-label="Status" class="w-36 flex-1 @xl:flex-none">
                <Select.Value />
            </Select.Trigger>
            <Select.Content>
                <Select.Item v-for="(label, value) in STATUS_ITEMS" :key="value" :value="value">{{
                    label
                }}</Select.Item>
            </Select.Content>
        </Select.Root>
        <Clickable.Button v-if="filtered" variant="ghost" size="sm" @click="emit('change', NO_FILTERS)">Reset</Clickable.Button>
    </search>
</template>
