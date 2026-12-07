<script setup lang="ts">
import {
    type CellState,
    type HeaderCellState,
    usePivotTableState,
    type ValueGridCell,
} from "@fragiola/pivot-table-vue";
import { defineComponent, h, type PropType } from "vue";
import { formatValue, keyLabel, valueLabel } from "#/blocks/data-04/data";
import { PivotTable } from "#/ui/pivot-table";

// The report as a table, composed from the pivot's parts like its
// template: the column headers over the row headers (a group's with its
// collapse toggle) and the value cells, revenue in dollars. A value cell
// opens its records (`drill`) on a press, or on Enter while it has the
// table's roving focus. The row and column labels are the fields'.
const props = defineProps<{ label: string }>();

/** Opens the records of a value cell, by its row line and column line. */
const emit = defineEmits<{ drill: [row: number, col: number] }>();

const drill = (cell: ValueGridCell) => emit("drill", cell.row, cell.col);

const enter = (event: KeyboardEvent, cell: ValueGridCell) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    drill(cell);
};

// A cell's value, in dollars when its value adds revenue up. A component
// of its own (not exported), as React's: it selects only what it shows.
const ValueText = defineComponent({
    props: { state: { type: Object as PropType<CellState>, required: true } },
    setup(own) {
        const money = usePivotTableState((model) =>
            Boolean(
                model
                    .get("pivot-table-json")
                    .values.find((value) => value.id === own.state.valueId)
                    ?.fields.includes("revenue"),
            ),
        );
        return () => formatValue(own.state.value, own.state.kind, money.value);
    },
});

// A header's label — "Total", a value's "Sum of Revenue", a subtotal's
// "Europe total", else its key — after its collapse toggle.
const Header = defineComponent({
    props: { state: { type: Object as PropType<HeaderCellState>, required: true } },
    setup(own) {
        const label = usePivotTableState((model) => {
            const state = own.state;
            if (state.kind === "total") return "Total";
            if (state.kind === "value") {
                const value = model.get("pivot-table-json").values.find((each) => each.id === state.valueId);
                return value ? valueLabel(value) : "";
            }
            const last = keyLabel(state.key.at(-1));
            return state.kind === "subtotal" ? `${last} total` : last;
        });
        return () =>
            h(PivotTable.HeaderLabel, null, () => [
                h(PivotTable.Toggle, { header: own.state, label: label.value }),
                label.value,
            ]);
    },
});
</script>

<template>
    <PivotTable.Frame class="max-h-[32rem]">
        <PivotTable.Table :aria-label="props.label">
            <PivotTable.Head>
                <PivotTable.Cols v-slot="{ rowIndex }">
                    <PivotTable.Row :row-index="rowIndex" v-slot="{ cell }">
                        <PivotTable.Corner v-if="cell.part === 'corner'" />
                        <PivotTable.HeaderCell v-else-if="cell.part === 'header-cell'" :cell="cell" v-slot="state">
                            <Header :state="state" />
                        </PivotTable.HeaderCell>
                        <PivotTable.Cell
                            v-else
                            :cell="cell"
                            aria-haspopup="dialog"
                            class="cursor-pointer"
                            v-slot="state"
                            @click="drill(cell)"
                            @keydown="(event: KeyboardEvent) => enter(event, cell)"
                        >
                            <ValueText :state="state" />
                        </PivotTable.Cell>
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
                        <PivotTable.Cell
                            v-else
                            :cell="cell"
                            aria-haspopup="dialog"
                            class="cursor-pointer"
                            v-slot="state"
                            @click="drill(cell)"
                            @keydown="(event: KeyboardEvent) => enter(event, cell)"
                        >
                            <ValueText :state="state" />
                        </PivotTable.Cell>
                    </PivotTable.Row>
                </PivotTable.Rows>
            </PivotTable.Body>
        </PivotTable.Table>
    </PivotTable.Frame>
</template>
