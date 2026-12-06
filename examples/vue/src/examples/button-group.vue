<script setup lang="ts">
import {
    AlignCenterIcon,
    AlignLeftIcon,
    AlignRightIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from "@lucide/vue";
import { Clickable } from "#/components/atoms/clickable";
import { ButtonGroup } from "#/components/ui/button-group";

const PALETTES = ["neutral", "blue", "green", "danger"] as const;

// A calendar's header, in the default look: Previous, Today and Next joined
// into one outline group, their strokes shared; a split button, a solid
// primary action and its menu trigger separated by a rule; and the same
// group in a column. Each button stays its own tab stop and keeps its own
// focus ring; a focused one rises above its neighbours. The join is
// logical: under dir="rtl" the row, its rounded ends and the chevrons'
// order mirror (the last row). Then one row of palettes: the colour is the
// palette class on each button.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-center gap-4">
            <ButtonGroup.Root aria-label="Month">
                <Clickable.Button variant="outline" shape="square" aria-label="Previous month">
                    <ChevronLeftIcon class="rtl:rotate-180" />
                </Clickable.Button>
                <Clickable.Button variant="outline">Today</Clickable.Button>
                <Clickable.Button variant="outline" shape="square" aria-label="Next month">
                    <ChevronRightIcon class="rtl:rotate-180" />
                </Clickable.Button>
            </ButtonGroup.Root>

            <ButtonGroup.Root aria-label="Publish">
                <Clickable.Button class="palette-neutral">Publish</Clickable.Button>
                <ButtonGroup.Separator />
                <Clickable.Button class="palette-neutral" shape="square" aria-label="More publish options">
                    <ChevronDownIcon />
                </Clickable.Button>
            </ButtonGroup.Root>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">vertical</span>
            <div class="flex flex-wrap items-center gap-2">
                <ButtonGroup.Root orientation="vertical" aria-label="Align">
                    <Clickable.Button variant="outline" shape="square" aria-label="Align start">
                        <AlignLeftIcon />
                    </Clickable.Button>
                    <Clickable.Button variant="outline" shape="square" aria-label="Align center">
                        <AlignCenterIcon />
                    </Clickable.Button>
                    <Clickable.Button variant="outline" shape="square" aria-label="Align end">
                        <AlignRightIcon />
                    </Clickable.Button>
                </ButtonGroup.Root>
            </div>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">dir="rtl"</span>
            <div class="flex flex-wrap items-center gap-2">
                <div dir="rtl">
                    <ButtonGroup.Root aria-label="Month">
                        <Clickable.Button variant="outline" shape="square" aria-label="Previous month">
                            <ChevronLeftIcon class="rtl:rotate-180" />
                        </Clickable.Button>
                        <Clickable.Button variant="outline">Today</Clickable.Button>
                        <Clickable.Button variant="outline" shape="square" aria-label="Next month">
                            <ChevronRightIcon class="rtl:rotate-180" />
                        </Clickable.Button>
                    </ButtonGroup.Root>
                </div>
            </div>
        </div>

        <!-- the same group, only its buttons' palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-2">
                <ButtonGroup.Root v-for="palette in PALETTES" :key="palette" :aria-label="palette">
                    <Clickable.Button :class="`palette-${palette}`">{{ palette }}</Clickable.Button>
                    <ButtonGroup.Separator />
                    <Clickable.Button
                        :class="`palette-${palette}`"
                        shape="square"
                        :aria-label="`More ${palette} options`"
                    >
                        <ChevronDownIcon />
                    </Clickable.Button>
                </ButtonGroup.Root>
            </div>
        </div>
    </div>
</template>
