<script setup lang="ts">
import {
    type FieldConfig,
    type PivotTableDocumentJson,
    type RowLayout,
    usePivotTableRef,
} from "@fragiola/pivot-table-vue";
import { ref } from "vue";
import { Clickable } from "#/components/atoms/clickable";
import { PivotTable } from "#/components/ui/pivot-table";
import { SegmentedControl } from "#/components/ui/segmented-control";

// Subtotals and collapsing: units by region, country and channel. Every
// region and country is a group with its own line — its subtotal, in
// medium weight — and a chevron that collapses it (or Enter on its header);
// the grand total closes the table in bold on soft. Europe starts
// collapsed, from the document. The toolbar runs the model's commands from
// outside the table, through the ref the template forwards to its Root:
// expand or collapse every group, and the row layout — one indented tree
// column (compact) or a column per field (tabular).

type Sale = {
    region: string;
    country: string;
    channel: string;
    quarter: string;
    units: number;
};

const COUNTRIES = [
    ["Europe", "France"],
    ["Europe", "Germany"],
    ["Americas", "Brazil"],
    ["Americas", "Canada"],
    ["Asia", "Japan"],
    ["Asia", "Korea"],
] as const;

const SALES: Sale[] = COUNTRIES.flatMap(([region, country], c) =>
    ["Q1", "Q2", "Q3", "Q4"].flatMap((quarter, q) =>
        ["Online", "Retail"].map((channel, h) => ({
            region,
            country,
            channel,
            quarter,
            units: 40 + ((c * 13 + q * 29 + h * 17) % 11) * 9,
        })),
    ),
);

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "region", label: "Region" },
    { name: "country", label: "Country" },
    { name: "channel", label: "Channel" },
    { name: "quarter", label: "Quarter" },
    { name: "units", label: "Units", areas: ["values"] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country", "channel"],
    cols: ["quarter"],
    values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
    collapsed: { rows: [["Europe"]] },
};

const table = usePivotTableRef();
const layout = ref<RowLayout>("compact");
const run = (command: "groups.expand-all" | "groups.collapse-all") =>
    table.current?.model.run(command, { axis: "rows" });

function setLayout(next: unknown) {
    if (next !== "compact" && next !== "tabular") return;
    layout.value = next;
    table.current?.model.run("layout.set", { rowLayout: next });
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-center gap-2">
            <Clickable.Button variant="outline" size="sm" @click="run('groups.expand-all')">Expand all</Clickable.Button>
            <Clickable.Button variant="outline" size="sm" @click="run('groups.collapse-all')">Collapse all</Clickable.Button>
            <SegmentedControl.Root aria-label="Row layout" class="ms-auto" :value="layout" @update:value="setLayout">
                <SegmentedControl.Item value="compact">
                    <SegmentedControl.ItemText>Compact</SegmentedControl.ItemText>
                </SegmentedControl.Item>
                <SegmentedControl.Item value="tabular">
                    <SegmentedControl.ItemText>Tabular</SegmentedControl.ItemText>
                </SegmentedControl.Item>
            </SegmentedControl.Root>
        </div>
        <PivotTable.Template.Simple
            :records="SALES"
            :fields="FIELDS"
            :default-config="CONFIG"
            :pivot-table-ref="table"
            aria-label="Units by region, country and channel"
        />
    </div>
</template>
