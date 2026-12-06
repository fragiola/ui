<script setup lang="ts">
import { ref } from "vue";
import { Text } from "#/components/atoms/text";
import { Editable } from "#/components/ui/editable";

// A project's settings in the default look: its name is
// Editable.Template.Simple, a text that becomes the field's box in place
// (the text does not move: the box only gains its stroke). Focusing it, or
// the pencil, starts the edit with the text selected; Enter or the check
// saves, Escape or the cross reverts, and the focus returns to the pencil.
// The description is composed from the parts: a double press (or its
// pencil, the keyboard's way) edits it, and leaving it saves. Each is named
// by its label through `aria-labelledby`. Then the states a reader needs: an
// empty value showing its placeholder, a read-only and a disabled one.
const saved = ref<string | null>(null);
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-5">
            <div class="flex flex-col gap-1.5">
                <Text.Label id="project-name">Project name</Text.Label>
                <Editable.Template.Simple
                    aria-labelledby="project-name"
                    name="project"
                    default-value="Fragiola website"
                    @value-commit="(value: string) => (saved = value)"
                />
                <span class="text-xs text-palette-accent/85">
                    {{ saved === null ? "Focus the name, or press the pencil, to rename it." : `Saved “${saved}”.` }}
                </span>
            </div>

            <div class="flex flex-col gap-1.5">
                <Text.Label id="project-description">Description</Text.Label>
                <Editable.Root
                    activation-mode="dblclick"
                    submit-mode="blur"
                    placeholder="Add a description"
                    default-value="The marketing site and the docs, in one export."
                >
                    <Editable.Area>
                        <Editable.Preview />
                        <Editable.Input aria-labelledby="project-description" />
                    </Editable.Area>
                    <Editable.EditTrigger aria-label="Edit description" />
                </Editable.Root>
                <span class="text-xs text-palette-accent/85">
                    Double-click it, or press the pencil, to edit; leaving the field saves it.
                </span>
            </div>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
                <div class="flex w-56 flex-col gap-1.5">
                    <Text.Label id="team-empty">Team</Text.Label>
                    <Editable.Template.Simple aria-labelledby="team-empty" placeholder="No team yet" />
                </div>
                <div class="flex w-56 flex-col gap-1.5">
                    <Text.Label id="owner-readonly">Owner, read-only</Text.Label>
                    <Editable.Template.Simple aria-labelledby="owner-readonly" default-value="Ada Lovelace" read-only />
                </div>
                <div class="flex w-56 flex-col gap-1.5">
                    <Text.Label id="region-disabled">Region, disabled</Text.Label>
                    <Editable.Template.Simple aria-labelledby="region-disabled" default-value="eu-west-1" disabled />
                </div>
            </div>
        </div>
    </div>
</template>
