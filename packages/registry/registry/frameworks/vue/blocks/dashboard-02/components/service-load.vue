<script setup lang="ts">
import { LOAD } from "#/blocks/dashboard-02/data";
import { Card } from "#/ui/card";
import { Meter } from "#/ui/meter";

// The load on the services, as meters (a measure within a range, not a
// task). Each one is named by its label and says its value. (React's
// service-load.tsx exports it beside SprintGoals; in Vue each component is
// its own file.)
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title as="h2">Service load</Card.Title>
            <Card.Description>Across every region, now.</Card.Description>
        </Card.Header>
        <Card.Content class="flex flex-col gap-4">
            <Meter.Root v-for="meter in LOAD" :key="meter.label" :value="meter.value">
                <Meter.Label>{{ meter.label }}</Meter.Label>
                <Meter.Value />
                <Meter.Track>
                    <Meter.Indicator />
                </Meter.Track>
            </Meter.Root>
        </Card.Content>
    </Card.Root>
</template>
