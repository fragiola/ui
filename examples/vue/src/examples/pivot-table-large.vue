<script setup lang="ts">
import {
    type FieldConfig,
    type HeaderCellState,
    type PivotTableDocumentJson,
    usePivotTableState,
} from "@fragiola/pivot-table-vue";
import { virtualization } from "@fragiola/pivot-table-vue/virtualization";
import { type ComponentPublicInstance, defineComponent, h, type PropType } from "vue";
import { PivotTable } from "#/components/ui/pivot-table";

// A large pivot table, virtualized: 5,760 orders grouped by region,
// country, product and month — over three thousand lines — of which only the
// lines in view (and a few past each edge) are in the page.
// `virtualization()` from the package's own entry does it: the table's
// Frame is the element that scrolls (its `scrollElement`, with a height),
// the head and the row headers stay in view, and the keyboard still goes
// everywhere (PageDown moves a screen). Composed from the parts: the
// table alone, with no field list.

type Order = {
    region: string;
    country: string;
    product: string;
    month: number;
    year: number;
    units: number;
};

const REGIONS = {
    Europe: ["France", "Germany", "Italy", "Spain", "Poland", "Sweden"],
    Americas: ["Brazil", "Canada", "Chile", "Mexico", "Peru", "USA"],
    Asia: ["China", "India", "Japan", "Korea", "Vietnam", "Thailand"],
    Africa: ["Egypt", "Ghana", "Kenya", "Morocco", "Nigeria", "Senegal"],
} as const;

const PRODUCTS = [
    "Bike",
    "Helmet",
    "Lock",
    "Light",
    "Pump",
    "Bottle",
    "Gloves",
    "Bag",
    "Bell",
    "Mirror",
] as const;

const ORDERS: Order[] = Object.entries(REGIONS).flatMap(([region, countries], r) =>
    countries.flatMap((country, c) =>
        PRODUCTS.flatMap((product, p) =>
            [2024, 2025].flatMap((year, y) =>
                Array.from({ length: 12 }, (_, m) => ({
                    region,
                    country,
                    product,
                    month: m + 1,
                    year,
                    units: 1 + ((r * 7 + c * 11 + p * 13 + m * 17 + y) % 40),
                })),
            ),
        ),
    ),
);

const FIELDS: readonly FieldConfig[] = [{ name: "units", areas: ["values"] }];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country", "product", "month"],
    cols: ["year"],
    values: [{ id: "units", aggregator: "sum", fields: ["units"] }],
};

const UNITS = new Intl.NumberFormat();

// The frame's element, from a function ref: Vue calls it while it mounts
// the frame, before the Root's element (whose own ref attaches the engine,
// which asks for its scroll element then); a template ref is set later.
let frame: HTMLElement | null = null;
const setFrame = (instance: unknown) => {
    frame = ((instance as ComponentPublicInstance | null)?.$el as HTMLElement | undefined) ?? null;
};
// read once, at mount: the frame is the element that scrolls
const features = [
    virtualization({
        estimateRowSize: 36,
        overscan: 6,
        scrollElement: () => frame,
    }),
];

const MONTHS = new Intl.DateTimeFormat("en", { month: "long" });

/** A key's label: a month's name at the month level, else the key. */
function keyText(state: HeaderCellState, fields: readonly string[]): string {
    if (state.kind === "total") return "Total";
    const key = state.key.at(-1);
    if (fields[state.key.length - 1] === "month" && typeof key === "number") {
        return MONTHS.format(new Date(2024, key - 1, 1));
    }
    return String(key);
}

// A header's label, after its toggle: a selection of the model, so the
// header renders again only when it changes.
const Header = defineComponent({
    props: { state: { type: Object as PropType<HeaderCellState>, required: true } },
    setup(props) {
        const label = usePivotTableState((model) =>
            keyText(props.state, model.get("pivot-table-json")[props.state.axis]),
        );
        return () =>
            h(PivotTable.HeaderLabel, null, () => [
                h(PivotTable.Toggle, { header: props.state, label: label.value }),
                label.value,
            ]);
    },
});

const valueText = (value: unknown) => (typeof value === "number" ? UNITS.format(value) : "");
</script>

<template>
    <div class="palette-surface w-full bg-palette-base text-palette-contrast">
        <PivotTable.Root :default-config="CONFIG" :records="ORDERS" :fields="FIELDS" :features="features">
            <p class="text-sm text-palette-accent/85">
                {{ UNITS.format(ORDERS.length) }} orders, by region, country, product and month.
            </p>
            <PivotTable.Frame :ref="setFrame" class="h-96">
                <PivotTable.Table aria-label="Units by region, country, product and month">
                    <PivotTable.Head>
                        <PivotTable.Cols v-slot="{ rowIndex }">
                            <PivotTable.Row :row-index="rowIndex" v-slot="{ cell }">
                                <PivotTable.Corner v-if="cell.part === 'corner'" />
                                <PivotTable.HeaderCell v-else-if="cell.part === 'header-cell'" :cell="cell" v-slot="state">
                                    <Header :state="state" />
                                </PivotTable.HeaderCell>
                                <PivotTable.Cell v-else :cell="cell" v-slot="state">{{ valueText(state.value) }}</PivotTable.Cell>
                            </PivotTable.Row>
                        </PivotTable.Cols>
                    </PivotTable.Head>
                    <PivotTable.Body>
                        <PivotTable.Rows v-slot="{ row }">
                            <PivotTable.Row :row-index="row.rowIndex" v-slot="{ cell }">
                                <PivotTable.Corner v-if="cell.part === 'corner'" />
                                <PivotTable.HeaderCell v-else-if="cell.part === 'header-cell'" :cell="cell" v-slot="state">
                                    <Header :state="state" />
                                </PivotTable.HeaderCell>
                                <PivotTable.Cell v-else :cell="cell" v-slot="state">{{ valueText(state.value) }}</PivotTable.Cell>
                            </PivotTable.Row>
                        </PivotTable.Rows>
                    </PivotTable.Body>
                </PivotTable.Table>
            </PivotTable.Frame>
        </PivotTable.Root>
    </div>
</template>
