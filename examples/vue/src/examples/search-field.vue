<script setup lang="ts">
import { computed, ref } from "vue";
import { Field } from "#/components/ui/field";
import { SearchField } from "#/components/ui/search-field";

const MEMBERS = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds"];

// A team list's search in the default look: typing filters the list,
// Escape or the clear button empties it (the button hides while the field
// is empty, and its name is the example's), and Enter submits the query.
// The control is only its middle: SearchField.Root sits in the field's row.
// Then the disabled state.
const query = ref("");
const submitted = ref<string | null>(null);
const shown = computed(() => MEMBERS.filter((member) => member.toLowerCase().includes(query.value.toLowerCase())));
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-sm flex-col gap-3">
            <Field.Row>
                <SearchField.Root v-model:value="query" @submit="(value: string) => (submitted = value)">
                    <SearchField.Icon />
                    <SearchField.Input aria-label="Search members" placeholder="Search members…" />
                    <SearchField.ClearButton aria-label="Clear search" />
                </SearchField.Root>
            </Field.Row>
            <ul class="flex flex-col gap-1 text-sm">
                <li v-for="member in shown" :key="member">{{ member }}</li>
                <li v-if="shown.length === 0" class="text-palette-accent/85">No member matches.</li>
            </ul>
            <p v-if="submitted !== null" class="text-sm text-palette-accent/85">Searched for “{{ submitted }}”.</p>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <Field.Row class="max-w-sm opacity-50">
                <SearchField.Root default-value="archived" disabled>
                    <SearchField.Icon />
                    <SearchField.Input aria-label="Search, disabled" />
                    <SearchField.ClearButton aria-label="Clear search" />
                </SearchField.Root>
            </Field.Row>
        </div>
    </div>
</template>
