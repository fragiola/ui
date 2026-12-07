<script setup lang="ts">
import type {
    FieldConfig,
    PivotTableDocument,
    PivotTableDocumentJson,
} from "@fragiola/pivot-table-vue";
import { ref } from "vue";
import { PivotTable } from "#/components/ui/pivot-table";

// Filters: a field's funnel opens its values with how many records hold
// each — search them, leave one out, keep "Only" one, or "Show all". A
// filter keeps its field's funnel checked wherever the field is, in the
// table or not: here the channel, not in the table, leaves out the
// marketplace, and the year keeps two of three. Every change hands the
// document to `update:config`; the line under the table reads its filters.

type Order = {
    category: string;
    product: string;
    channel: string;
    year: number;
    revenue: number;
};

const PRODUCTS = [
    ["Audio", "Headphones"],
    ["Audio", "Speaker"],
    ["Video", "Camera"],
    ["Video", "Projector"],
    ["Home", "Lamp"],
] as const;

const ORDERS: Order[] = PRODUCTS.flatMap(([category, product], p) =>
    [2023, 2024, 2025].flatMap((year, y) =>
        ["Online", "Retail", "Marketplace"].map((channel, h) => ({
            category,
            product,
            channel,
            year,
            revenue: 300 + ((p * 19 + y * 31 + h * 43) % 10) * 85,
        })),
    ),
);

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "category", label: "Category" },
    { name: "product", label: "Product" },
    { name: "channel", label: "Channel" },
    { name: "year", label: "Year" },
    { name: "revenue", label: "Revenue", areas: ["values"] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["category", "product"],
    cols: ["year"],
    values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }],
    filters: {
        channel: { exclude: ["Marketplace"] },
        year: { include: [2024, 2025] },
    },
};

/** The document's filters, in words. */
function filtersText(document: PivotTableDocument): string {
    const names = Object.keys(document.filters);
    if (names.length === 0) return "No filter applies.";
    return `Filtered by ${names.join(", ")}.`;
}

const text = ref("Filtered by channel, year.");
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
        <PivotTable.Template.Simple
            :records="ORDERS"
            :fields="FIELDS"
            :default-config="CONFIG"
            aria-label="Revenue by category, product and year"
            @update:config="(document: PivotTableDocument) => (text = filtersText(document))"
        />
        <p class="text-sm text-palette-accent/85" role="status">{{ text }}</p>
    </div>
</template>
