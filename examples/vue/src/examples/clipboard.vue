<script setup lang="ts">
import { Text } from "#/components/atoms/text";
import { Clipboard } from "#/components/ui/clipboard";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring and the copied check take colour. Literal here because
// examples are published source (the code panel shows this file verbatim,
// with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// An API key and an install command in the default look:
// Clipboard.Template.Simple shows the value read-only beside a copy button;
// a press copies it, the button's icon becomes a `ring` check for a while,
// and "Copied to clipboard" is announced to a screen reader without the
// focus moving. Then a share button composed from the parts: its default
// slot reads the state, so its visible text, "Copy link" and then "Copied",
// is also its accessible name (no `aria-label`; the Indicator's icon is
// hidden from assistive technology), and last the same clipboard in each
// surface-ring palette.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-4">
            <div class="flex flex-col gap-2">
                <Text.Label for="api-key">API key</Text.Label>
                <Clipboard.Template.Simple value="sk_live_51HxFragiolaExampleKey" id="api-key" aria-label="API key" />
            </div>
            <div class="flex flex-col gap-2">
                <span class="text-sm font-medium">Install</span>
                <Clipboard.Template.Simple
                    value="npx shadcn@latest add @fragiola/clipboard"
                    aria-label="Install command"
                />
            </div>
            <Clipboard.Root value="https://fragiola.com/ui" announcement="Link copied">
                <Clipboard.Trigger class="aspect-auto px-3">
                    <template #default="{ state }">
                        <Clipboard.Indicator />
                        {{ state.copied ? "Copied" : "Copy link" }}
                    </template>
                </Clipboard.Trigger>
            </Clipboard.Root>
        </div>

        <!-- the same clipboard, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Clipboard.Template.Simple
                    v-for="palette in SURFACE_RING"
                    :key="palette"
                    :value="palette"
                    :aria-label="`Palette name, ${palette}`"
                    :class="`palette-${palette} w-48`"
                />
            </div>
        </div>
    </div>
</template>
