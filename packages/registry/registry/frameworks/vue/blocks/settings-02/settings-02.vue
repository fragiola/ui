<script setup lang="ts">
import { computed, type HTMLAttributes, ref } from "vue";
import { Text } from "#/atoms/text";
import InvoicesTable from "#/blocks/settings-02/components/invoices-table.vue";
import PaymentMethod from "#/blocks/settings-02/components/payment-method.vue";
import PlanPicker from "#/blocks/settings-02/components/plan-picker.vue";
import UsageCard from "#/blocks/settings-02/components/usage-card.vue";
import { CURRENT_PLAN, PLANS } from "#/blocks/settings-02/data";
import { cn } from "#/lib/cn";
import { Toast } from "#/ui/toast";

// Settings 02 — billing: the usage against the plan as meters, the card on
// file with an edit dialog (a validated form), the plans as cards to choose
// from (the current one marked, a switch confirmed by a toast) and the
// invoices in a table, each downloadable. On the fixtures in `data.ts`.
// Mount it in the app's billing route; it scrolls with the page. Usage
// and payment stack below 48rem, the plans below 42rem.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const plan = ref(CURRENT_PLAN);
const current = computed(() => PLANS.find((p) => p.id === plan.value));
</script>

<template>
    <Toast.Provider>
        <div
            :class="
                cn(
                    'palette-surface @container min-h-full w-full bg-palette-base text-palette-contrast',
                    props.class,
                )
            "
        >
            <div class="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 @3xl:p-8">
                <header class="flex flex-col gap-1">
                    <Text.Heading>Billing</Text.Heading>
                    <p class="text-sm text-palette-accent/85">
                        You are on the {{ current?.name }} plan, renewed on the 1st of every month.
                    </p>
                </header>
                <div class="grid gap-6 @3xl:grid-cols-2">
                    <UsageCard />
                    <PaymentMethod />
                </div>
                <PlanPicker :current="plan" @change="(next: string) => (plan = next)" />
                <InvoicesTable />
            </div>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
