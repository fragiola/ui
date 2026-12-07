<script setup lang="ts">
import { GOALS } from "#/blocks/dashboard-02/data";
import { Card } from "#/ui/card";
import { Progress } from "#/ui/progress";

// The sprint's goals, as progress bars (work done out of the work to do).
// Each one is named by its label and says its value.
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title as="h2">Sprint goals</Card.Title>
            <Card.Description>Sprint 24 ends on Friday.</Card.Description>
        </Card.Header>
        <Card.Content class="flex flex-col gap-4">
            <Progress.Root v-for="goal in GOALS" :key="goal.label" :value="goal.done" :max="goal.total">
                <div class="flex items-center justify-between gap-2">
                    <Progress.Label>{{ goal.label }}</Progress.Label>
                    <span class="text-sm tabular-nums text-palette-accent/85">{{ goal.done }} of {{ goal.total }}</span>
                </div>
                <Progress.Track>
                    <Progress.Indicator />
                </Progress.Track>
            </Progress.Root>
        </Card.Content>
    </Card.Root>
</template>
