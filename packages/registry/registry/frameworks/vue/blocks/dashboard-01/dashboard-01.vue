<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import AppShell from "#/blocks/application-shell-01/components/app-shell.vue";
import PageHeading from "#/blocks/application-shell-01/components/page-heading.vue";
import PagePlaceholder from "#/blocks/application-shell-01/components/page-placeholder.vue";
import RecentOrders from "#/blocks/dashboard-01/components/recent-orders.vue";
import StatCards from "#/blocks/dashboard-01/components/stat-cards.vue";
import VisitorsChart from "#/blocks/dashboard-01/components/visitors-chart.vue";
import { cn } from "#/lib/cn";

// Dashboard 01 — analytics in Application Shell 01: stat cards with their
// trend badges, daily visitors as an area chart with a 7 / 30 / 90-day
// toggle, and the recent orders in a Data Grid that sorts. It is the
// shell's Overview page; the other pages are the shell's placeholders.
// Installing it installs the shell too (`@fragiola/application-shell-01`).
// Everything stacks on a phone, and the grid scrolls inside itself.
//
// The one prop is `class`, the palette channel of the page beside the
// sidebar (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AppShell :class="cn(props.class)">
        <template #default="{ page }">
            <template v-if="page.id === 'overview'">
                <PageHeading :page="page" />
                <StatCards />
                <VisitorsChart />
                <RecentOrders />
            </template>
            <PagePlaceholder v-else :page="page" />
        </template>
    </AppShell>
</template>
