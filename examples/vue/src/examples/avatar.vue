<script setup lang="ts">
import { Avatar } from "#/components/ui/avatar";

const MEMBERS = [
    { name: "Ada Lovelace", role: "Owner", src: 1, initials: "AL" },
    { name: "Grace Hopper", role: "Admin", src: 2, initials: "GH" },
    { name: "Alan Turing", role: "Member", src: null, initials: "AT" },
] as const;

// A workspace's member list in the default look: an avatar with an image,
// and one without, which shows its initials. Then the sizes, set with a
// size-* class, and a broken image falling back to the initials. No palette
// row: an avatar is not "a blue avatar".
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <ul class="flex max-w-sm flex-col gap-3">
            <li v-for="member in MEMBERS" :key="member.name" class="flex items-center gap-3">
                <Avatar.Root>
                    <Avatar.Image
                        v-if="member.src"
                        :src="`https://avatars.githubusercontent.com/u/${member.src}?v=4`"
                        :alt="member.name"
                    />
                    <Avatar.Fallback>{{ member.initials }}</Avatar.Fallback>
                </Avatar.Root>
                <div class="flex flex-col">
                    <span class="text-sm font-medium">{{ member.name }}</span>
                    <span class="text-xs text-palette-accent/85">{{ member.role }}</span>
                </div>
            </li>
        </ul>

        <!-- a captioned row: the caption is a <span>, not a heading -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">size</span>
            <div class="flex items-center gap-4">
                <Avatar.Root>
                    <Avatar.Fallback>AL</Avatar.Fallback>
                </Avatar.Root>
                <Avatar.Root class="size-12">
                    <Avatar.Fallback>AL</Avatar.Fallback>
                </Avatar.Root>
                <Avatar.Root class="size-16">
                    <Avatar.Fallback>AL</Avatar.Fallback>
                </Avatar.Root>
            </div>
        </div>

        <!-- the image fails to load: the fallback takes its place -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">broken image</span>
            <div class="flex items-center gap-4">
                <Avatar.Root>
                    <Avatar.Image src="/broken.jpg" alt="Broken" />
                    <Avatar.Fallback>??</Avatar.Fallback>
                </Avatar.Root>
            </div>
        </div>
    </div>
</template>
