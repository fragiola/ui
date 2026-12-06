<script setup lang="ts">
import {
    BellIcon,
    CheckIcon,
    LockIcon,
    ShieldCheckIcon,
    UsersIcon,
} from "@lucide/vue";
import { FeaturedIcon } from "#/components/ui/featured-icon";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button).
const CHROMATIC = [
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
    "danger",
] as const;

const FEATURES = [
    {
        icon: UsersIcon,
        title: "Shared workspaces",
        text: "Invite your team and work on the same projects.",
    },
    {
        icon: LockIcon,
        title: "Single sign-on",
        text: "Members sign in with your identity provider.",
    },
    {
        icon: BellIcon,
        title: "Activity alerts",
        text: "Hear about changes as soon as they happen.",
    },
] as const;

// A plan's feature list, in the default look: each feature led by a
// featured icon, a circle in the floor's soft tint with the icon in its
// accent. It is decorative (the text says what it means). Then a larger one
// set by a class, and last the same icon in each chromatic palette: the
// colour is the palette class on the icon, there is no colour variant.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <ul class="flex max-w-md flex-col gap-4">
            <li v-for="feature in FEATURES" :key="feature.title" class="flex gap-3">
                <FeaturedIcon><component :is="feature.icon" /></FeaturedIcon>
                <div class="flex flex-col gap-0.5 text-sm">
                    <span class="font-medium">{{ feature.title }}</span>
                    <span class="text-palette-accent/85">{{ feature.text }}</span>
                </div>
            </li>
        </ul>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">size-14</span>
            <div class="flex flex-wrap items-center gap-2">
                <FeaturedIcon class="size-14">
                    <ShieldCheckIcon />
                </FeaturedIcon>
            </div>
        </div>

        <!-- the same icon, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-2">
                <FeaturedIcon
                    v-for="palette in CHROMATIC"
                    :key="palette"
                    role="img"
                    :aria-label="palette"
                    :class="`palette-${palette}`"
                >
                    <CheckIcon />
                </FeaturedIcon>
            </div>
        </div>
    </div>
</template>
