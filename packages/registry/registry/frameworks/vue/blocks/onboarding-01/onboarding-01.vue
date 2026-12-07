<script setup lang="ts">
import { type HTMLAttributes, ref, watch } from "vue";
import DetailsStep from "#/blocks/onboarding-01/components/details-step.vue";
import DoneView from "#/blocks/onboarding-01/components/done-view.vue";
import InviteStep from "#/blocks/onboarding-01/components/invite-step.vue";
import PlanStep from "#/blocks/onboarding-01/components/plan-step.vue";
import {
    detailsErrors,
    EMPTY_SETUP,
    planErrors,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Steps } from "#/ui/steps";

const TITLES = ["Details", "Invite team", "Plan"];

// Onboarding 01 — a workspace setup wizard on Steps: the details (a name,
// the URL it suggests, the team's size), the team to invite (a Tags Input
// of addresses and their role), the plan, then a done view. A step moves
// on only when it is valid: Continue says what is missing under each field
// and the steps ahead stay closed. Back, and the steps already reached,
// keep every value. The focus goes to each step's heading. Mount it in the
// app's onboarding route; it scrolls with the page. Narrower than 36rem
// the steps show their numbers only.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const setup = ref<Setup>(EMPTY_SETUP);
const step = ref(0);
// The heading the focus goes to once the step changed (not on mount).
const root = ref<HTMLDivElement>();
watch(
    step,
    (current) => {
        root.value
            ?.querySelector<HTMLElement>(`[data-step-heading="${current}"]`)
            ?.focus();
    },
    { flush: "post" },
);

const go = (next: number) => {
    step.value = next;
};
const update = (patch: Partial<Setup>) => {
    setup.value = { ...setup.value, ...patch };
};

const valid = (index: number) =>
    index === 0
        ? Object.keys(detailsErrors(setup.value)).length === 0
        : index === 2
          ? Object.keys(planErrors(setup.value)).length === 0
          : true;

function restart() {
    setup.value = EMPTY_SETUP;
    go(0);
}
</script>

<template>
    <div
        ref="root"
        :class="
            cn(
                'palette-surface @container flex min-h-full w-full flex-col items-center bg-palette-base p-4 text-palette-contrast @3xl:p-10',
                props.class,
            )
        "
    >
        <Card.Root class="w-full max-w-2xl">
            <Card.Header>
                <Card.Title as="h1">Set up your workspace</Card.Title>
                <Card.Description>Three steps, and your team can start.</Card.Description>
            </Card.Header>
            <Card.Content>
                <Steps.Root
                    :count="TITLES.length"
                    :step="step"
                    linear
                    :is-step-valid="valid"
                    @update:step="go"
                >
                    <Steps.List aria-label="Workspace setup">
                        <Steps.Item v-for="(title, index) in TITLES" :key="title" :index="index">
                            <Steps.Trigger>
                                <Steps.Indicator />
                                <Steps.Text class="sr-only @xl:not-sr-only">
                                    <Steps.Title>{{ title }}</Steps.Title>
                                </Steps.Text>
                            </Steps.Trigger>
                            <Steps.Separator v-if="index < TITLES.length - 1" />
                        </Steps.Item>
                    </Steps.List>
                    <Steps.Content :index="0">
                        <DetailsStep :setup="setup" @change="update" @done="go(1)" />
                    </Steps.Content>
                    <Steps.Content :index="1">
                        <InviteStep :setup="setup" @change="update" @done="go(2)" />
                    </Steps.Content>
                    <Steps.Content :index="2">
                        <PlanStep :setup="setup" @change="update" @done="go(3)" />
                    </Steps.Content>
                    <Steps.CompletedContent>
                        <DoneView :setup="setup" @restart="restart" />
                    </Steps.CompletedContent>
                </Steps.Root>
            </Card.Content>
        </Card.Root>
    </div>
</template>
