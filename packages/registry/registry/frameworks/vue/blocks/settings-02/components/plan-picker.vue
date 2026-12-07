<script setup lang="ts">
import { CheckIcon, CircleCheckIcon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, ref, useId, useTemplateRef } from "vue";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { changePlan, money, PLANS } from "#/blocks/settings-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Radio, RadioGroup } from "#/ui/radio";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// A plan card is a label around its radio: a press anywhere on it chooses
// the plan, the arrows move between them, and the chosen one takes the
// `ring` border.
const card = cn(
    foundation.panel(),
    "flex cursor-pointer flex-col gap-3 p-4 transition-colors duration-150 has-data-checked:border-palette-ring",
);

// The plans, one radio card each with its price and what it includes, the
// current one badged. Choosing another brings up the switch, which waits on
// `changePlan`, makes it the current plan (`change`) and ends in a toast.
const props = defineProps<{ current: string }>();
const emit = defineEmits<{ change: [plan: string] }>();

const toasts = Toast.useToastManager<ToastData>();
const id = useId();
const chosen = ref(props.current);
const pending = ref(false);
// The switch's buttons leave with the decision: the focus goes back to
// the plan that is now chosen.
const plans = useTemplateRef<ComponentPublicInstance>("plans");
const focusChosen = () =>
    requestAnimationFrame(() =>
        (plans.value?.$el as HTMLElement | undefined)
            ?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')
            ?.focus(),
    );
const next = computed(() => PLANS.find((plan) => plan.id === chosen.value));

async function confirm() {
    const plan = next.value;
    if (!plan) return;
    pending.value = true;
    await changePlan(plan.id);
    pending.value = false;
    emit("change", plan.id);
    focusChosen();
    toasts.add({
        title: "Plan changed",
        description: `You are now on ${plan.name}, ${money(plan.price)} a month.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}

function keep() {
    chosen.value = props.current;
    focusChosen();
}
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title :id="`${id}-title`" as="h2">Plan</Card.Title>
            <Card.Description>Change it at any time; the difference is prorated.</Card.Description>
        </Card.Header>
        <Card.Content ref="plans">
            <RadioGroup
                :aria-labelledby="`${id}-title`"
                :value="chosen"
                class="grid gap-4 @2xl:grid-cols-3"
                @update:value="(value: unknown) => (chosen = String(value))"
            >
                <label v-for="plan in PLANS" :key="plan.id" :for="`${id}-${plan.id}`" :class="card">
                    <span class="flex items-center justify-between gap-2">
                        <span class="flex items-center gap-2 font-medium">
                            <Radio.Root :id="`${id}-${plan.id}`" :value="plan.id">
                                <Radio.Indicator />
                            </Radio.Root
                            >{{ plan.name }}
                        </span>
                        <Badge v-if="plan.id === props.current" variant="soft">Current</Badge>
                    </span>
                    <span class="text-2xl font-semibold"
                        >{{ money(plan.price) }}<span class="text-sm font-normal text-palette-accent/85"> a month</span></span
                    >
                    <span class="text-sm text-palette-accent/85">{{ plan.description }}</span>
                    <ul class="flex flex-col gap-1.5 text-sm">
                        <li v-for="feature in plan.features" :key="feature" class="flex items-center gap-2">
                            <CheckIcon aria-hidden="true" class="size-icon-sm shrink-0" />{{ feature }}
                        </li>
                    </ul>
                </label>
            </RadioGroup>
        </Card.Content>
        <Card.Footer v-if="chosen !== props.current && next" class="flex-wrap justify-end">
            <Clickable.Button variant="outline" :disabled="pending" @click="keep">Keep current plan</Clickable.Button>
            <Clickable.Button class="palette-neutral" :disabled="pending" @click="confirm">
                <Spinner v-if="pending" aria-hidden />{{ pending ? "Switching…" : `Switch to ${next.name}` }}
            </Clickable.Button>
        </Card.Footer>
    </Card.Root>
</template>
