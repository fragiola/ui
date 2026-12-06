<script setup lang="ts">
import { Meter } from "#/components/ui/meter";

// The chromatic palettes. Literal here because examples are published
// source (the code panel shows this file verbatim, with a copy button).
const PALETTES = ["blue", "purple", "green", "orange", "rose"] as const;

// A workspace's usage in the default look: storage against its quota (the
// value formatted as a percentage) and seats against the plan, each a
// labelled meter whose fill is `ring`. Then one row of palettes: the same
// meter, only its palette-* class changed.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-sm flex-col gap-5">
            <Meter.Root :value="62">
                <Meter.Label>Storage</Meter.Label>
                <Meter.Value />
                <Meter.Track>
                    <Meter.Indicator />
                </Meter.Track>
            </Meter.Root>
            <Meter.Root :value="8" :max="10" :format="{ style: 'decimal' }">
                <Meter.Label>Seats</Meter.Label>
                <Meter.Value v-slot="{ formattedValue }">{{ formattedValue }} of 10</Meter.Value>
                <Meter.Track>
                    <Meter.Indicator />
                </Meter.Track>
            </Meter.Root>
        </div>

        <!-- the same meter, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Meter.Root
                    v-for="palette in PALETTES"
                    :key="palette"
                    :value="70"
                    :aria-label="`Usage, ${palette}`"
                    :class="`palette-${palette} w-24`"
                >
                    <Meter.Track>
                        <Meter.Indicator />
                    </Meter.Track>
                </Meter.Root>
            </div>
        </div>
    </div>
</template>
