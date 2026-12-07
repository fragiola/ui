<script setup lang="ts">
import { computed, ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { ACTIVITY } from "#/blocks/dashboard-02/data";
import { Avatar } from "#/ui/avatar";
import { Card } from "#/ui/card";

// What the team did lately, newest first: the latest four, and the rest
// behind "Show all" (the button says how many more there are, and toggles
// back).
const FIRST = 4;

const all = ref(false);
const shown = computed(() => (all.value ? ACTIVITY : ACTIVITY.slice(0, FIRST)));
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title as="h2">Activity</Card.Title>
            <Card.Description>Deploys, alerts and changes.</Card.Description>
        </Card.Header>
        <Card.Content>
            <ol class="flex flex-col gap-4">
                <li v-for="event in shown" :key="event.id" class="flex items-start gap-3">
                    <Avatar.Root class="size-8">
                        <Avatar.Fallback>{{ event.initials }}</Avatar.Fallback>
                    </Avatar.Root>
                    <p class="flex min-w-0 flex-col gap-0.5">
                        <span><span class="font-medium">{{ event.who }}</span> <span class="text-palette-accent/85">{{ event.what }}</span></span>
                        <span class="text-xs text-palette-accent/85">{{ event.when }}</span>
                    </p>
                </li>
            </ol>
        </Card.Content>
        <Card.Footer>
            <Clickable.Button variant="outline" size="sm" :aria-expanded="all" @click="all = !all">{{
                all ? "Show less" : `Show all (${ACTIVITY.length - FIRST} more)`
            }}</Clickable.Button>
        </Card.Footer>
    </Card.Root>
</template>
