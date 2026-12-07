<script setup lang="ts">
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import StepHeading from "#/blocks/onboarding-01/components/step-heading.vue";
import {
    createWorkspace,
    PLANS,
    planErrors,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Form } from "#/ui/form";
import { Radio, RadioGroup } from "#/ui/radio";
import { Spinner } from "#/ui/spinner";
import { Steps } from "#/ui/steps";

// A plan card is a label around its radio: a press anywhere on it chooses
// the plan, and the chosen one takes the `ring` border. (Bound as an
// object: the block's own markup takes no consumer class to merge.)
const card = cn(
    foundation.panel(),
    "flex cursor-pointer items-start gap-3 p-4 transition-colors duration-150 has-data-checked:border-palette-ring",
);

// The last step: the plan to start on, one radio card each. Create
// workspace asks for a plan when none is chosen (the focus on the plans),
// then waits on `createWorkspace` and emits `done`.
const props = defineProps<{ setup: Setup }>();
const emit = defineEmits<{ change: [patch: Partial<Setup>]; done: [] }>();

const id = useId();
const error = ref<string>();
const pending = ref(false);

function changePlan(plan: unknown) {
    emit("change", { plan: String(plan) });
    error.value = undefined;
}

async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (pending.value) return;
    const found = planErrors(props.setup).plan;
    error.value = found;
    if (found) {
        (event.currentTarget as HTMLFormElement)
            .querySelector<HTMLElement>('[role="radio"]')
            ?.focus();
        return;
    }
    pending.value = true;
    await createWorkspace(props.setup);
    pending.value = false;
    emit("done");
}
</script>

<template>
    <Form novalidate :aria-labelledby="`${id}-title`" @submit="submit">
        <StepHeading
            :index="2"
            :id="`${id}-title`"
            title="Choose a plan"
            description="Every plan starts with a 14-day trial of Pro."
        />
        <div class="flex flex-col gap-2">
            <RadioGroup
                :aria-labelledby="`${id}-title`"
                :aria-describedby="error ? `${id}-error` : undefined"
                :aria-invalid="error ? true : undefined"
                :value="props.setup.plan"
                class="grid gap-3 @xl:grid-cols-3"
                @update:value="changePlan"
            >
                <label v-for="plan in PLANS" :key="plan.id" :for="`${id}-${plan.id}`" v-bind="{ class: card }">
                    <Radio.Root :id="`${id}-${plan.id}`" :value="plan.id" class="mt-0.5">
                        <Radio.Indicator />
                    </Radio.Root>
                    <span class="flex min-w-0 flex-col gap-1">
                        <span class="font-medium">{{ plan.name }}</span>
                        <span class="text-sm">{{ plan.price }}</span>
                        <span class="text-xs text-palette-accent/85">{{ plan.description }}</span>
                    </span>
                </label>
            </RadioGroup>
            <Text.Error v-if="error" :id="`${id}-error`">{{ error }}</Text.Error>
        </div>
        <Steps.Actions class="justify-between">
            <Steps.PrevTrigger :disabled="pending">Back</Steps.PrevTrigger>
            <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                <Spinner v-if="pending" aria-hidden />{{ pending ? "Creating…" : "Create workspace" }}
            </Clickable.Button>
        </Steps.Actions>
    </Form>
</template>
