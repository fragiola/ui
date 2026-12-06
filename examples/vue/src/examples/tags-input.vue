<script setup lang="ts">
import { ref } from "vue";
import { Text } from "#/components/atoms/text";
import { TagsInput } from "#/components/ui/tags-input";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring takes colour. Literal here because examples are
// published source (the code panel shows this file verbatim, with a copy
// button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

// An invitation's recipients in the default look: Enter, a comma or a paste
// adds addresses as tags (the same chips as a Combobox's), Backspace at the
// start and the arrows reach the tags, Backspace or Delete removes one, and
// a refused text stays in the field with the reason below it. The parts are
// composed here; the keywords below are TagsInput.Template.Simple, editable
// by Enter or a double press on a tag. The control is named by its label
// through `aria-labelledby`. Then the disabled state, and last the same
// control in each surface-ring palette: only the focus ring changes.
const refused = ref<string | null>(null);

function refuse(text: string, { cause }: { cause: string }) {
    refused.value =
        cause === "duplicate"
            ? `${text} is already invited.`
            : cause === "max"
              ? "Up to 5 people at a time."
              : `${text} is not an email address.`;
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-5">
            <div class="flex flex-col gap-2">
                <Text.Label id="recipients-label">Invite people</Text.Label>
                <TagsInput.Root
                    v-slot="{ value }"
                    name="recipients"
                    :default-value="['ada@example.com', 'grace@example.com']"
                    :max="5"
                    :validate="isEmail"
                    @value-change="refused = null"
                    @value-invalid="refuse"
                >
                    <TagsInput.Control>
                        <TagsInput.Tag v-for="(email, index) in value" :key="email" :index="index">
                            <TagsInput.TagText>{{ email }}</TagsInput.TagText>
                            <TagsInput.TagRemove :aria-label="`Remove ${email}`" />
                        </TagsInput.Tag>
                        <TagsInput.Input aria-labelledby="recipients-label" placeholder="name@example.com" />
                    </TagsInput.Control>
                    <TagsInput.ClearTrigger aria-label="Clear recipients" />
                </TagsInput.Root>
                <Text.Error v-if="refused" role="status">{{ refused }}</Text.Error>
                <span v-else class="text-xs text-palette-accent/85">Press Enter or type a comma to add someone.</span>
            </div>

            <div class="flex flex-col gap-2">
                <Text.Label id="keywords-label">Keywords</Text.Label>
                <TagsInput.Template.Simple
                    aria-labelledby="keywords-label"
                    :default-value="['design', 'accessibility', 'rtl']"
                    editable
                    placeholder="Add a keyword…"
                />
            </div>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div class="flex w-72 flex-col gap-2">
                    <Text.Label id="locked-label">Labels, disabled</Text.Label>
                    <TagsInput.Template.Simple
                        aria-labelledby="locked-label"
                        :default-value="['billing', 'urgent']"
                        disabled
                    />
                </div>
            </div>
        </div>

        <!-- the same control, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <TagsInput.Template.Simple
                    v-for="palette in SURFACE_RING"
                    :key="palette"
                    :aria-label="`Tags, ${palette}`"
                    :default-value="['tag']"
                    :class="`palette-${palette} w-56`"
                />
            </div>
        </div>
    </div>
</template>
