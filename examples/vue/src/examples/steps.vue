<script setup lang="ts">
import { ref } from "vue";
import { Input } from "#/components/atoms/fields";
import { Field } from "#/components/ui/field";
import { Steps } from "#/components/ui/steps";

// A workspace setup in three steps, linear: the next step opens only once
// the current one is valid (a workspace name). The list shows each step
// complete, current or to come; Back and Next move, and the steps already
// reached can be pressed. Then the same steps vertical.
const name = ref("");
const steps = [
    { title: "Workspace", description: "Name it" },
    {
        title: "Team",
        description: "Invite people",
        content: "Invite your team by email, or skip and do it later.",
    },
    {
        title: "Plan",
        description: "Choose a plan",
        content: "Start on the free plan; upgrade at any time.",
    },
];
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-10 bg-palette-base text-palette-contrast">
        <Steps.Template.Simple
            aria-label="Workspace setup"
            :steps="steps"
            linear
            :is-step-valid="(index: number) => index !== 0 || name.trim() !== ''"
        >
            <template #step="{ step, index }">
                <Field.Root v-if="index === 0" class="max-w-xs">
                    <Field.Label>Workspace name</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input v-model:value="name" placeholder="Acme" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
                <p v-else class="text-sm text-palette-accent/85">{{ step.content }}</p>
            </template>
            <template #completed>
                <p class="text-sm">All set: {{ name || "your workspace" }} is ready.</p>
            </template>
        </Steps.Template.Simple>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">vertical</span>
            <Steps.Root :count="3" :default-step="1" orientation="vertical">
                <Steps.List aria-label="Order">
                    <Steps.Item v-for="(title, index) in ['Ordered', 'Shipped', 'Delivered']" :key="title" :index="index">
                        <Steps.Trigger>
                            <Steps.Indicator />
                            <Steps.Text>
                                <Steps.Title>{{ title }}</Steps.Title>
                            </Steps.Text>
                        </Steps.Trigger>
                        <Steps.Separator v-if="index < 2" />
                    </Steps.Item>
                </Steps.List>
            </Steps.Root>
        </div>
    </div>
</template>
