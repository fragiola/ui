<script setup lang="ts">
import { Separator } from "#/components/ui/separator";

// An account summary in the default look: the separator reads the floor's
// line role, the same colour as every border. Horizontal between sections,
// vertical between the inline links of a footer.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex w-full max-w-sm flex-col gap-4">
            <div class="flex flex-col gap-1">
                <span class="text-sm font-medium">Ada Lovelace</span>
                <span class="text-sm text-palette-accent/85">ada@example.com</span>
            </div>
            <Separator />
            <dl class="flex flex-col gap-2 text-sm">
                <div class="flex justify-between">
                    <dt class="text-palette-accent/85">Plan</dt>
                    <dd>Team</dd>
                </div>
                <div class="flex justify-between">
                    <dt class="text-palette-accent/85">Seats</dt>
                    <dd>8 of 10</dd>
                </div>
            </dl>
            <Separator />
            <div class="flex h-5 items-center gap-3 text-sm">
                <a href="#billing" class="hover:underline">Billing</a>
                <Separator orientation="vertical" />
                <a href="#security" class="hover:underline">Security</a>
                <Separator orientation="vertical" />
                <a href="#sign-out" class="hover:underline">Sign out</a>
            </div>
        </div>
    </div>
</template>
