<script setup lang="ts">
import { Clickable } from "#/atoms/clickable";
import { PROVIDERS } from "#/blocks/authentication-02/data";
import { Separator } from "#/ui/separator";

// The other ways in, under a rule that says so: one outline button per
// provider, stacked on a phone and side by side from `sm`. A press emits
// `select` with the provider's label (React's `onSelect`).
const emit = defineEmits<{ select: [label: string] }>();
</script>

<template>
    <div class="flex flex-col gap-4">
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <Separator />
            <span class="text-xs text-palette-accent/85">Or continue with</span>
            <Separator />
        </div>
        <div class="grid gap-2 sm:grid-cols-2">
            <Clickable.Button
                v-for="provider in PROVIDERS"
                :key="provider.id"
                type="button"
                variant="outline"
                @click="emit('select', provider.label)"
            >
                <component :is="provider.icon" aria-hidden="true" />
                {{ provider.label }}
            </Clickable.Button>
        </div>
    </div>
</template>
