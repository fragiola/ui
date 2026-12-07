<script setup lang="ts">
import { TrendingDownIcon, TrendingUpIcon } from "@lucide/vue";
import { Badge } from "#/atoms/badge";
import { STATS, type Stat } from "#/blocks/dashboard-01/data";
import { Card } from "#/ui/card";

// The period at a glance: one card per stat, its value and a badge with the
// trend. Whether a change is good is the stat's own (fewer refunds is), so
// the badge says the direction in its icon and its words, and its colour
// says whether it is good news: green, or danger.

// A lower refund total is good news; for every other stat, higher is.
const good = (stat: Stat) =>
    stat.label === "Refunds" ? stat.change < 0 : stat.change > 0;
</script>

<template>
    <ul aria-label="This month" class="grid gap-4 @lg:grid-cols-2 @5xl:grid-cols-4">
        <li v-for="stat in STATS" :key="stat.label">
            <Card.Root class="h-full">
                <Card.Header>
                    <Card.Title as="h2" class="text-sm font-medium">{{ stat.label }}</Card.Title>
                    <p class="text-2xl font-semibold tabular-nums">{{ stat.value }}</p>
                    <Card.Action>
                        <Badge variant="outline" :class="good(stat) ? 'palette-green' : 'palette-danger'">
                            <component :is="stat.change > 0 ? TrendingUpIcon : TrendingDownIcon" aria-hidden="true" class="me-1" />
                            <span class="sr-only">{{ stat.change > 0 ? "Up" : "Down" }} </span>{{ Math.abs(stat.change) }}%
                        </Badge>
                    </Card.Action>
                </Card.Header>
                <Card.Footer class="text-sm text-palette-accent/85">{{ stat.hint }}</Card.Footer>
            </Card.Root>
        </li>
    </ul>
</template>
