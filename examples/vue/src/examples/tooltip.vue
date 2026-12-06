<script setup lang="ts">
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@lucide/vue";
import { Clickable } from "#/components/atoms/clickable";
import { Tooltip } from "#/components/ui/tooltip";

const ACTIONS = [
    { label: "Bold", shortcut: "⌘B", icon: BoldIcon },
    { label: "Italic", shortcut: "⌘I", icon: ItalicIcon },
    { label: "Underline", shortcut: "⌘U", icon: UnderlineIcon },
] as const;

// An editor toolbar, in the default look: icon buttons whose names live in
// tooltips. The tooltip travels through a portal and inherits the floor's
// palette from the owning subtree. The provider shares the delay between
// triggers: once one tooltip is open, moving to the next button opens its
// tooltip without waiting again.
</script>

<template>
    <div class="palette-surface flex items-center gap-1 bg-palette-base text-palette-contrast">
        <Tooltip.Provider>
            <Tooltip.Root v-for="action in ACTIONS" :key="action.label">
                <Tooltip.Trigger :as="Clickable.Button" variant="icon" shape="square" :aria-label="action.label">
                    <component :is="action.icon" />
                </Tooltip.Trigger>
                <Tooltip.Content>{{ action.label }} {{ action.shortcut }}</Tooltip.Content>
            </Tooltip.Root>
        </Tooltip.Provider>
    </div>
</template>
