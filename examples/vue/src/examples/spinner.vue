<script setup lang="ts">
import { Badge } from "#/components/atoms/badge";
import { Clickable } from "#/components/atoms/clickable";
import { Spinner } from "#/components/ui/spinner";

// An invoices page while it works, in the default look: a Save button that
// is saving (disabled, the spinner in the button's colour and icon size, the
// text saying what happens so the spinner is hidden from assistive
// technology), a sync badge, and a list that is loading, its spinner
// announced as a status. The spinner follows the motion axis: still at
// `none` and under prefers-reduced-motion, where the open circle alone says
// "loading". Then the icon sizes, set by a class.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-center gap-3">
            <Clickable.Button class="palette-neutral" disabled>
                <Spinner aria-hidden />
                Saving…
            </Clickable.Button>
            <Clickable.Button variant="outline" disabled>
                <Spinner aria-hidden />
                Exporting
            </Clickable.Button>
            <Badge class="gap-1">
                <Spinner aria-hidden class="size-icon-xs" />
                Syncing
            </Badge>
        </div>

        <div class="flex items-center gap-2 text-sm text-palette-accent/85">
            <Spinner aria-label="Loading invoices" />
            Loading invoices
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">sizes</span>
            <div class="flex flex-wrap items-center gap-4">
                <Spinner class="size-icon-sm" />
                <Spinner />
                <Spinner class="size-icon-lg" />
            </div>
        </div>
    </div>
</template>
