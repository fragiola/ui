<script setup lang="ts">
import { computed } from "vue";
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
// their avatar and their name in a tooltip. A reset while any is set. The
// landmark is a `<search>` element (through `<component is>`: Vue's
// compiler does not know the tag yet).
const props = defineProps<{ filters: Filters }>();

const emit = defineEmits<{ change: [filters: Filters] }>();

const set = (patch: Partial<Filters>) => emit("change", { ...props.filters, ...patch });
const filtered = computed(() => props.filters.query !== "" || props.filters.people.length > 0);
</script>

<template>
    <component is="search" aria-label="Filter cards" class="flex flex-wrap items-center gap-2">
        <Field.Row class="w-full @xl:w-64">
            <SearchField.Root :value="props.filters.query" @update:value="(query: string) => set({ query })">
                <SearchField.Icon />
                <SearchField.Input aria-label="Search cards" placeholder="Search by title or label…" />
                <SearchField.ClearButton aria-label="Clear search" />
            </SearchField.Root>
        </Field.Row>
        <ToggleGroup
            multiple
            aria-label="Assignees"
            :value="[...props.filters.people]"
            @update:value="(people: string[]) => set({ people })"
        >
            <Tooltip.Root v-for="person in PEOPLE" :key="person.id">
                <Tooltip.Trigger :as="Toggle" :value="person.id" shape="square" :aria-label="person.name">
                    <Avatar.Root aria-hidden="true" class="size-6">
                        <Avatar.Fallback class="text-xs">{{ person.initials }}</Avatar.Fallback>
                    </Avatar.Root>
                </Tooltip.Trigger>
                <Tooltip.Content>{{ person.name }}</Tooltip.Content>
            </Tooltip.Root>
        </ToggleGroup>
        <Clickable.Button v-if="filtered" variant="ghost" size="sm" @click="emit('change', NO_FILTERS)">Reset</Clickable.Button>
    </component>
</template>
