<script setup lang="ts">
import { ChevronDownIcon } from "@lucide/vue";
import { Collapsible } from "#/components/ui/collapsible";

// An order summary whose details fold away, in the default look. The
// collapsible shares the disclosure family with the accordion: one trigger,
// one panel, read from the floor's palette. It starts open here
// (`default-open`), so the chevron starts turned: the trigger carries
// data-panel-open. Then the one state a reader needs, disabled. A
// collapsible has no colour of its own, so there is no palettes row.
//
// The root carries a width (see the accordion example): a widthless root
// resizes with the open panel and the demo jumps.
</script>

<template>
    <div class="palette-surface flex w-full max-w-xl flex-col gap-6 bg-palette-base text-palette-contrast">
        <Collapsible.Root default-open>
            <Collapsible.Trigger>
                Order #4821 · 3 items
                <ChevronDownIcon class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180" />
            </Collapsible.Trigger>
            <Collapsible.Panel>
                <Collapsible.Content>
                    Wool scarf, linen shirt and a canvas tote. Shipped on March 4 from Lisbon; it arrives in two to
                    four business days.
                </Collapsible.Content>
            </Collapsible.Panel>
        </Collapsible.Root>

        <!-- a captioned row: the caption is a <span>, not a heading -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">disabled</span>
            <Collapsible.Root disabled>
                <Collapsible.Trigger>
                    Order #4790 · archived
                    <ChevronDownIcon class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180" />
                </Collapsible.Trigger>
                <Collapsible.Panel>
                    <Collapsible.Content>Archived orders cannot be opened.</Collapsible.Content>
                </Collapsible.Panel>
            </Collapsible.Root>
        </div>
    </div>
</template>
