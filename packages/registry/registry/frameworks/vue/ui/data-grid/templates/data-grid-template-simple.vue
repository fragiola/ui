<script lang="ts">
import type { RowKey } from "@fragiola/data-grid-vue";
import {
    type ComputedRef,
    computed,
    defineComponent,
    h,
    type InjectionKey,
    inject,
} from "vue";
import SelectAllCell from "../features/data-grid-select-all-cell.vue";

// The keys "select all" covers, handed to the header's check box: the
// columns stay the same arrays while the rows change.
const SelectableKeys: InjectionKey<ComputedRef<readonly RowKey[]>> =
    Symbol("DataGridSelectableKeys");

const SelectAll = defineComponent({
    name: "DataGridSelectAll",
    setup() {
        const keys = inject(
            SelectableKeys,
            computed(() => []),
        );
        return () => h(SelectAllCell, { rowKeys: keys.value });
    },
});

// namespaced: a column of the consumer's may be called "select"
const SELECT_COLUMN = "data-grid-select";
</script>

<script setup lang="ts" generic="TRow">
import {
    type Column,
    type ColumnOrGroup,
    type DataGridFeatures,
    type DataGridRef,
    type EditCellRenderProps,
    type RowKeyGetter,
    type RowSelectable,
    useDataGridRef,
} from "@fragiola/data-grid-vue";
import { type HTMLAttributes, provide, type VNodeChild } from "vue";
import Body from "../data-grid-body.vue";
import Cell from "../data-grid-cell.vue";
import Empty from "../data-grid-empty.vue";
import Grid from "../data-grid-grid.vue";
import Header from "../data-grid-header.vue";
import HeaderRow from "../data-grid-header-row.vue";
import Root from "../data-grid-root.vue";
import Row from "../data-grid-row.vue";
import CellEditor from "../features/data-grid-cell-editor.vue";
import Pagination from "../features/data-grid-pagination.vue";
import SelectCell from "../features/data-grid-select-cell.vue";
import { Cells, HeaderCells, HeaderRows, Rows } from "../parts";
import SimpleHeaderCell from "./data-grid-template-simple-header-cell.vue";

// DataGrid.Template.Simple — a whole grid in one line, from its columns
// and rows (or rows in memory, `useLocalRows`) and the features it
// installs:
//
//   const features = [navigation(), sorting(), rowSelection(), pagination()];
//   const local = useLocalRows(people, columns, { features, pageSize: 25 });
//   <DataGrid.Template.Simple
//       :features="features"
//       v-bind="local.props"
//       :columns="columns"
//       :row-key="(person) => person.id"
//       row-selection="multiple"
//       aria-label="People"
//       class="h-96"
//   />
//
// The header (a row per level of column groups), the virtualized body and
// the empty state. The rest follows the features installed — read from the
// model by each piece (a feature not installed renders nothing), and from
// the same `features` list for the columns, which exist before the model:
//   sorting       a sort indicator in each sortable header cell
//   columnResize  a resizer on each resizable column's edge
//   rowSelection  a check box column first ("select all" over the rows
//                 given), with `rowSelection` set; pinned at the start with
//                 columnPinning
//   filtering     a filter under each column's name (a select for a column
//                 with `meta.filterOptions`; none with `meta.filterable`
//                 false)
//   editing       an editable column without `renderEditCell` gets the
//                 text editor
//   pagination    the pages below the grid (and `pageSizes` to choose from)
// Navigation and pinning need no piece: they are the package's and the
// cells'. It is assembled from the `DataGrid.*` parts and nothing else: a
// grid that outgrows it (a toolbar, a cell of its own, summary rows) copies
// this file and edits the parts. Other templates are examples to copy,
// never registry code.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density. (Root's
//    `rowHeight` and `headerRowHeight` fall through as the Root's own,
//    the engine's geometry; unless given, the Root sets them from the
//    spacing scale.)
// 3. One class, going to the main piece (Root): its size (a grid needs
//    a height), and the palette channel. The pages render after the Root,
//    outside it: they take the palette in scope around the template.
//
// Forbidden: renderRow / cellProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 5: aria-label, aria-labelledby, empty,
// pageSizes and class. Root's own props — features, columns, rows,
// rowKey, getRow, rowCount, the features' state (sortColumns,
// rowSelection, columnFilters, pageIndex…), their events (cell-edit…),
// gridRef… — are behaviour, falling through to the Root, not template
// configuration. The ones it reads (features, columns, rows, rowKey,
// gridRef, rowSelection, isRowSelectable) are declared and handed on. If
// an eighth is needed, stop and record it.
//
// Names: the grid's is the consumer's (`aria-label` or `aria-labelledby`);
// the pieces' words are their English defaults. `empty` is text, or the
// `#empty` slot.
defineOptions({ inheritAttrs: false });

const props = defineProps<{
    features?: DataGridFeatures | undefined;
    columns?: readonly ColumnOrGroup<TRow, VNodeChild>[] | undefined;
    rows?: readonly TRow[] | undefined;
    rowKey?: RowKeyGetter<TRow> | undefined;
    gridRef?: DataGridRef<TRow> | undefined;
    rowSelection?: "single" | "multiple" | undefined;
    isRowSelectable?: RowSelectable<TRow> | undefined;
    /** The grid's name (or `aria-labelledby`): the package sets none. */
    ariaLabel?: string | undefined;
    ariaLabelledby?: string | undefined;
    /** What an empty grid shows: "No rows" unless given. */
    empty?: string | undefined;
    /** With pagination(), the page sizes to choose from. */
    pageSizes?: readonly number[] | undefined;
    class?: HTMLAttributes["class"];
}>();

defineSlots<{
    /** What an empty grid shows, in place of `empty`. */
    empty?: () => unknown;
}>();

const own = useDataGridRef<TRow>();
const gridRef = computed(() => props.gridRef ?? own);
const installed = computed(
    () => new Set((props.features ?? []).map((feature) => feature.name)),
);

// The columns as given, plus what the features installed add: the check
// box column first, the text editor on an editable column without one.
function columnsFor(
    columns: readonly ColumnOrGroup<TRow, VNodeChild>[],
    installed: ReadonlySet<string>,
    selecting: boolean,
): readonly ColumnOrGroup<TRow, VNodeChild>[] {
    const withEditor = (
        entry: ColumnOrGroup<TRow, VNodeChild>,
    ): ColumnOrGroup<TRow, VNodeChild> => {
        if ("children" in entry && entry.children) {
            return { ...entry, children: entry.children.map(withEditor) };
        }
        const column = entry as Column<TRow, VNodeChild>;
        return column.editable && !column.renderEditCell
            ? {
                  ...column,
                  renderEditCell: (
                      editProps: EditCellRenderProps<TRow, VNodeChild>,
                  ) => h(CellEditor, editProps),
              }
            : column;
    };
    const given = installed.has("editing") ? columns.map(withEditor) : columns;
    if (!installed.has("rowSelection") || !selecting) return given;
    const select: Column<TRow, VNodeChild> = {
        key: SELECT_COLUMN,
        width: 44,
        pinned: installed.has("columnPinning") ? "start" : undefined,
        meta: { filterable: false },
        renderHeaderCell: () => h(SelectAll),
        renderCell: ({ rowIndex }) => h(SelectCell, { rowIndex }),
    };
    return [select, ...given];
}

const shown = computed(() =>
    columnsFor(
        props.columns ?? [],
        installed.value,
        props.rowSelection !== undefined,
    ),
);
const selectable = computed(() => {
    const keep = props.isRowSelectable;
    const rowKey = props.rowKey;
    return (props.rows ?? []).flatMap((row, index) =>
        !keep || keep(row, index) ? [rowKey ? rowKey(row, index) : index] : [],
    );
});
provide(SelectableKeys, selectable);

const filtering = computed(() => installed.value.has("filtering"));

// The props read here, handed on to the Root; a feature's only when given
// (an absent one is no attribute on the element).
const forwarded = computed(() => ({
    ...(props.rowSelection !== undefined
        ? { rowSelection: props.rowSelection }
        : {}),
    ...(props.isRowSelectable !== undefined
        ? { isRowSelectable: props.isRowSelectable }
        : {}),
}));
</script>

<template>
    <Root
        v-bind="{ ...$attrs, ...forwarded, class: props.class }"
        :features="props.features"
        :rows="props.rows"
        :row-key="props.rowKey"
        :columns="shown"
        :grid-ref="gridRef"
    >
        <Grid :aria-label="props.ariaLabel" :aria-labelledby="props.ariaLabelledby">
            <Header>
                <HeaderRows v-slot="{ row }">
                    <HeaderRow :row="row">
                        <HeaderCells v-slot="{ cell }">
                            <SimpleHeaderCell :cell="cell" :filtering="filtering" />
                        </HeaderCells>
                    </HeaderRow>
                </HeaderRows>
            </Header>
            <Body>
                <Rows v-slot="{ row }">
                    <Row :row="row">
                        <Cells v-slot="{ cell }">
                            <Cell :cell="cell" />
                        </Cells>
                    </Row>
                </Rows>
            </Body>
            <Empty>
                <template v-if="$slots.empty || props.empty !== undefined" #default>
                    <slot name="empty">{{ props.empty }}</slot>
                </template>
            </Empty>
        </Grid>
    </Root>
    <Pagination v-if="installed.has('pagination')" :grid-ref="gridRef" :page-sizes="props.pageSizes" />
</template>
