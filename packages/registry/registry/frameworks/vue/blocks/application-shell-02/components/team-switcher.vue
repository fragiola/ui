<script setup lang="ts">
import { ChevronsUpDownIcon } from "@lucide/vue";
import { TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Sidebar } from "#/ui/sidebar";

// The team at the top of the column, and the menu that switches it (the
// `change` event): a radio group, so the menu says which team is current.
// The page beside the sidebar follows (its breadcrumb starts with the team).
defineProps<{ team: Team }>();
const emit = defineEmits<{ change: [team: Team] }>();

function choose(id: string | null) {
    const next = TEAMS.find((option) => option.id === id);
    if (next) emit("change", next);
}
</script>

<template>
    <Sidebar.Menu>
        <Sidebar.MenuItem>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger :as="Sidebar.MenuButton" size="lg" :aria-label="`${team.name}, switch team`">
                    <span aria-hidden="true" class="palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base font-semibold text-palette-contrast">{{ team.initial }}</span>
                    <span class="flex min-w-0 flex-col leading-tight">
                        <span class="truncate font-medium text-palette-contrast">{{ team.name }}</span>
                        <span class="truncate text-xs">{{ team.plan }}</span>
                    </span>
                    <ChevronsUpDownIcon class="ms-auto" />
                </DropdownMenu.Trigger>
                <DropdownMenu.Content align="start">
                    <DropdownMenu.Group>
                        <DropdownMenu.Label>Teams</DropdownMenu.Label>
                        <DropdownMenu.RadioGroup :value="team.id" @value-change="choose">
                            <DropdownMenu.RadioItem v-for="option in TEAMS" :key="option.id" :value="option.id">{{ option.name }}</DropdownMenu.RadioItem>
                        </DropdownMenu.RadioGroup>
                    </DropdownMenu.Group>
                </DropdownMenu.Content>
            </DropdownMenu.Root>
        </Sidebar.MenuItem>
    </Sidebar.Menu>
</template>
