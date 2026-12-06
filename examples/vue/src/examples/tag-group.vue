<script setup lang="ts">
import { ref } from "vue";
import { TagGroup } from "#/components/ui/tag-group";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring and the chosen tag's fill take colour. Literal here
// because examples are published source (the code panel shows this file
// verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const TOPICS = [
    { value: "design", label: "Design" },
    { value: "engineering", label: "Engineering" },
    { value: "research", label: "Research" },
    { value: "marketing", label: "Marketing" },
    { value: "support", label: "Support" },
];

// A board's topic filter in the default look: one tab stop, the arrows,
// Home and End move through the tags, Space, Enter or a press toggles one
// (a chosen tag is `checked`, the `ring` fill), and Delete, Backspace or a
// tag's remove button removes it from the filter (the app removes it in
// `@remove`, and the focus moves on). The tags are the same chips as a
// Combobox's and a Tags Input's. Then a single choice from
// TagGroup.Template.Simple with a disabled tag, and last the same group in
// each surface-ring palette.
const topics = ref(TOPICS);
const chosen = ref<string[]>(["design"]);

function remove(value: string) {
    topics.value = topics.value.filter((t) => t.value !== value);
    chosen.value = chosen.value.filter((v) => v !== value);
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-3">
            <TagGroup.Root v-model:value="chosen" selection-mode="multiple" @remove="remove">
                <TagGroup.Label>Topics</TagGroup.Label>
                <TagGroup.List>
                    <TagGroup.Tag v-for="topic in topics" :key="topic.value" :value="topic.value">
                        <TagGroup.TagCell>
                            {{ topic.label }}
                            <TagGroup.RemoveButton :aria-label="`Remove ${topic.label}`" />
                        </TagGroup.TagCell>
                    </TagGroup.Tag>
                </TagGroup.List>
                <p v-if="topics.length === 0" class="text-sm text-palette-accent/85">
                    No topics left.
                    <button type="button" class="underline underline-offset-4" @click="topics = TOPICS">
                        Restore them
                    </button>
                </p>
            </TagGroup.Root>
            <p class="text-sm text-palette-accent/85">
                {{ chosen.length ? `Showing ${chosen.length} of ${topics.length} topics.` : "Showing every topic." }}
            </p>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <TagGroup.Template.Simple
                    label="Status"
                    selection-mode="single"
                    :default-value="['open']"
                    :disabled-keys="['archived']"
                    :tags="[
                        { value: 'open', label: 'Open' },
                        { value: 'closed', label: 'Closed' },
                        { value: 'archived', label: 'Archived' },
                    ]"
                />
            </div>
        </div>

        <!-- the same group, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <TagGroup.Template.Simple
                    v-for="palette in SURFACE_RING"
                    :key="palette"
                    :aria-label="`Size, ${palette}`"
                    selection-mode="single"
                    :default-value="['M']"
                    :tags="['S', 'M', 'L']"
                    :class="`palette-${palette}`"
                />
            </div>
        </div>
    </div>
</template>
