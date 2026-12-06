<script setup lang="ts">
import { Link } from "#/components/ui/link";

// A docs page's navigation: the page you are on is the current link, a
// section not published yet is a disabled link (still reachable with Tab
// and announced as unavailable; its press goes nowhere), and the rest are
// plain links, all with Text.Link's look. A router's link goes through
// `as` (`:as="RouterLink"`) or the `#render` slot.
const PAGES = [
    { href: "#introduction", label: "Introduction" },
    { href: "#installation", label: "Installation", current: true },
    { href: "#theming", label: "Theming" },
    { href: "#migration", label: "Migration guide", disabled: true },
];
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
        <nav aria-label="Documentation">
            <ul class="flex flex-wrap gap-x-6 gap-y-2">
                <li v-for="page in PAGES" :key="page.href">
                    <Link :href="page.href" :current="page.current" :disabled="page.disabled">{{
                        page.label
                    }}</Link>
                </li>
            </ul>
        </nav>
    </div>
</template>
