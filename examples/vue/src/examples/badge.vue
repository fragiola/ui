<script setup lang="ts">
import { CheckIcon } from "@lucide/vue";
import { Badge } from "#/components/atoms/badge";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button).
const CHROMATIC = ["blue", "purple", "green", "orange", "rose", "danger"] as const;

const INVOICES = [
    { id: "INV-1042", customer: "Northwind", amount: "$1,280.00", status: "paid" },
    { id: "INV-1043", customer: "Contoso", amount: "$640.00", status: "due" },
    { id: "INV-1044", customer: "Fabrikam", amount: "$2,150.00", status: "draft" },
] as const;

// An invoice list in the default look: a badge per status, its variant
// saying how loud it is: solid (palette-neutral) for what needs attention,
// soft for what is settled, outline for what is not sent yet. Soft and
// outline take the floor's palette. Then a badge with an icon, and last the
// same badge in each chromatic palette: the colour is the palette class on
// the badge, there is no colour variant.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <ul class="flex max-w-md flex-col divide-y divide-palette-line text-sm">
            <li v-for="invoice in INVOICES" :key="invoice.id" class="flex items-center gap-4 py-3">
                <span class="w-20 font-medium">{{ invoice.id }}</span>
                <span class="flex-1 text-palette-accent/85">{{ invoice.customer }}</span>
                <span class="tabular-nums">{{ invoice.amount }}</span>
                <span class="w-14 text-end">
                    <Badge v-if="invoice.status === 'paid'">Paid</Badge>
                    <Badge v-if="invoice.status === 'due'" class="palette-neutral" variant="solid">Due</Badge>
                    <Badge v-if="invoice.status === 'draft'" variant="outline">Draft</Badge>
                </span>
            </li>
        </ul>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">with icon</span>
            <div class="flex flex-wrap items-center gap-2">
                <Badge><CheckIcon />Verified</Badge>
            </div>
        </div>

        <!-- the same badge, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-2">
                <Badge v-for="palette in CHROMATIC" :key="palette" :class="`palette-${palette}`">{{
                    palette
                }}</Badge>
            </div>
        </div>
    </div>
</template>
