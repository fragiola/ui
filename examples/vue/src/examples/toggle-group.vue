<script setup lang="ts">
import {
    AlignCenterIcon,
    AlignLeftIcon,
    AlignRightIcon,
    BoldIcon,
    ItalicIcon,
    StrikethroughIcon,
} from "@lucide/vue";
import { ref } from "vue";
import { Toggle } from "#/components/ui/toggle";
import { ToggleGroup } from "#/components/ui/toggle-group";

// A paragraph's alignment, one pressed at most, and its text styles, any
// number pressed (`multiple`), in the default look. Each group is one tab
// stop: Tab enters it, the arrows move between its toggles (swapped in
// RTL), Space or Enter presses. Then the disabled and vertical groups.
const align = ref<string[]>(["left"]);
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-center gap-4">
            <ToggleGroup v-model:value="align" aria-label="Alignment">
                <Toggle value="left" shape="square" aria-label="Align left">
                    <AlignLeftIcon />
                </Toggle>
                <Toggle value="center" shape="square" aria-label="Align center">
                    <AlignCenterIcon />
                </Toggle>
                <Toggle value="right" shape="square" aria-label="Align right">
                    <AlignRightIcon />
                </Toggle>
            </ToggleGroup>
            <ToggleGroup aria-label="Text style" multiple :default-value="['bold']">
                <Toggle value="bold" shape="square" aria-label="Bold">
                    <BoldIcon />
                </Toggle>
                <Toggle value="italic" shape="square" aria-label="Italic">
                    <ItalicIcon />
                </Toggle>
                <Toggle value="strike" shape="square" aria-label="Strikethrough">
                    <StrikethroughIcon />
                </Toggle>
            </ToggleGroup>
            <span class="text-sm text-palette-accent/85">Aligned {{ align[0] ?? "nowhere" }}</span>
        </div>

        <!-- a captioned row: the caption is a <span>, not a heading -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
                <ToggleGroup aria-label="Plan" :default-value="['monthly']" disabled>
                    <Toggle value="monthly" variant="outline">Monthly</Toggle>
                    <Toggle value="yearly" variant="outline">Yearly</Toggle>
                </ToggleGroup>
                <ToggleGroup aria-label="Sort" orientation="vertical" :default-value="['newest']">
                    <Toggle value="newest">Newest</Toggle>
                    <Toggle value="oldest">Oldest</Toggle>
                    <Toggle value="popular">Popular</Toggle>
                </ToggleGroup>
            </div>
        </div>
    </div>
</template>
