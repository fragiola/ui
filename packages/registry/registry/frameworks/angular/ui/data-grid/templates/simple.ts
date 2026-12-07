import {
    Component,
    computed,
    DestroyRef,
    inject,
    input,
    type OnInit,
    type TemplateRef,
    ViewContainerRef,
    viewChild,
} from "@angular/core";
import {
    type CellTemplateProps,
    type Column,
    type ColumnOrGroup,
    contextOf,
    DataGridCellContent,
    type DataGridNode,
    DataGridRoot as DataGridRootPrimitive,
    DataGridTemplate,
    type EditCellRenderProps,
    type HeaderCellInfo,
    type RowKey,
    type TemplateContext,
    templateContent,
} from "@fragiola/data-grid-angular";
import { DataGridRowSelection } from "@fragiola/data-grid-angular/row-selection";
import { DataGridCellEditor } from "../features/cell-editor";
import { DataGridColumnResizer } from "../features/column-resizer";
import { DataGridHeaderFilter } from "../features/header-filter";
import { DataGridPagination } from "../features/pagination";
import {
    DataGridSelectAllCell,
    DataGridSelectCell,
} from "../features/row-selection";
import { DataGridSortIndicator } from "../features/sort-indicator";
import {
    DataGridBody,
    DataGridCell,
    DataGridCells,
    DataGridEmpty,
    DataGridGrid,
    DataGridHeader,
    DataGridHeaderCell,
    DataGridHeaderCells,
    DataGridHeaderLabel,
    DataGridHeaderRow,
    DataGridHeaderRows,
    DataGridHeaderTitle,
    DataGridRoot,
    DataGridRow,
    DataGridRows,
} from "../parts";

// DataGrid.Template.Simple, in Angular (React's: ui/data-grid/templates/
// simple.tsx, which holds the three rules and the ceiling of seven props)
// — a whole grid in one element, from its columns and rows (or rows in
// memory, `injectLocalRows`) and the features it installs:
//
//   readonly features = [navigation(), sorting(), rowSelection(), pagination()];
//   readonly local = injectLocalRows(people, columns, { features: this.features, pageSize: 25 });
//   <div fuiDataGridTemplateSimple [features]="features" [localRows]="local"
//        [columns]="columns" [rowKey]="rowKey" rowSelection="multiple"
//        aria-label="People" class="h-96"></div>
//
// A component on the consumer's element, which is the Root: the Root's
// inputs and outputs (the package's root inputs, the features' — sortColumns,
// rowSelection, columnFilters, pageIndex…, `(cellEdit)`…, `localRows`,
// gridRef) are behaviour, forwarded to it, and its one `class` is the
// Root's (its size: a grid needs a height; the palette channel). Its own
// inputs are four: aria-label and aria-labelledby (the grid's name, put on
// the grid, not the Root), empty (text: "No rows" unless given) and
// pageSizes.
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
// The columns it adds render the package's way, a template with its context
// (`templateContent`), from templates declared here, inside the Root. The
// columns it shows are given to the Root as a source of its props
// (`addPropsSource`), over the `columns` input. The pages render after the
// Root, outside it, through the Root's own view container (its next
// sibling): they take the palette in scope around the template. It is
// assembled from the DATA_GRID parts and nothing else: a grid that outgrows
// it copies this file and edits the parts.
//
// Names: the grid's is the consumer's (`aria-label` or `aria-labelledby`);
// the pieces' words are their English defaults.

// namespaced: a column of the consumer's may be called "select"
const SELECT_COLUMN = "data-grid-select";

type Edit = EditCellRenderProps<unknown, DataGridNode>;

/** Each template's ids apart from another's. */
let templates = 0;

@Component({
    selector: "[fuiDataGridTemplateSimple]",
    imports: [
        DataGridTemplate,
        DataGridCellContent,
        DataGridGrid,
        DataGridHeader,
        DataGridHeaderRows,
        DataGridHeaderRow,
        DataGridHeaderCells,
        DataGridHeaderCell,
        DataGridHeaderLabel,
        DataGridHeaderTitle,
        DataGridBody,
        DataGridRows,
        DataGridRow,
        DataGridCells,
        DataGridCell,
        DataGridEmpty,
        DataGridSortIndicator,
        DataGridColumnResizer,
        DataGridHeaderFilter,
        DataGridSelectCell,
        DataGridSelectAllCell,
        DataGridCellEditor,
        DataGridPagination,
    ],
    hostDirectives: [
        { directive: DataGridRoot, inputs: ["class", "localRows"] },
    ],
    // the grid's name is the grid's, never the Root's
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    template: `
        <ng-template #selectAll [dataGridTemplate]="headerContext"
            ><ng-container fuiDataGridSelectAllCell [rowKeys]="selectable()"></ng-container
        ></ng-template>
        <ng-template #selectRow [dataGridTemplate]="cellContext" let-rowIndex="rowIndex"
            ><ng-container fuiDataGridSelectCell [rowIndex]="rowIndex"></ng-container
        ></ng-template>
        <ng-template #editor [dataGridTemplate]="editContext" let-edit
            ><div fuiDataGridCellEditor [edit]="edit"></div
        ></ng-template>
        <ng-template #pages
            ><div fuiDataGridPagination [pageSizes]="pageSizes()"></div
        ></ng-template>
        <div fuiDataGridGrid [attr.aria-label]="ariaLabel() ?? null" [attr.aria-labelledby]="ariaLabelledby() ?? null">
            <div fuiDataGridHeader>
                <ng-template fuiDataGridHeaderRows let-row>
                    <div [fuiDataGridHeaderRow]="row">
                        <ng-template fuiDataGridHeaderCells let-cell>
                            <!-- with a filter, the cell is named by its title alone -->
                            <div [fuiDataGridHeaderCell]="cell" [attr.aria-labelledby]="filtering() ? titleOf(cell) : null">
                                <span fuiDataGridHeaderLabel
                                    ><span fuiDataGridHeaderTitle [id]="titleOf(cell)"><ng-container *dataGridCellContent /></span
                                    ><span fuiDataGridSortIndicator [cell]="cell"></span
                                ></span>
                                @if (filtering()) {
                                    <div fuiDataGridHeaderFilter [cell]="cell"></div>
                                }
                                <div fuiDataGridColumnResizer [cell]="cell"></div>
                            </div>
                        </ng-template>
                    </div>
                </ng-template>
            </div>
            <div fuiDataGridBody>
                <ng-template fuiDataGridRows let-row>
                    <div [fuiDataGridRow]="row">
                        <ng-template fuiDataGridCells let-cell>
                            <div [fuiDataGridCell]="cell"></div>
                        </ng-template>
                    </div>
                </ng-template>
            </div>
            @if (empty() !== undefined) {
                <div fuiDataGridEmpty>{{ empty() }}</div>
            } @else {
                <div fuiDataGridEmpty></div>
            }
        </div>
    `,
})
export class DataGridTemplateSimple implements OnInit {
    /** The grid's name (or `aria-labelledby`): the package sets none. */
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    /** What an empty grid shows: "No rows" unless given. */
    readonly empty = input<string>();
    /** With pagination(), the page sizes to choose from. */
    readonly pageSizes = input<readonly number[]>();

    readonly #root = inject(DataGridRoot);
    readonly #primitive = inject(DataGridRootPrimitive);
    readonly #selection = inject(DataGridRowSelection);
    readonly #container = inject(ViewContainerRef);
    readonly #id = `fui-data-grid-${templates++}`;

    protected readonly headerContext = contextOf<object>();
    protected readonly cellContext = contextOf<CellTemplateProps>();
    protected readonly editContext = contextOf<Edit>();
    private readonly selectAll =
        viewChild.required<TemplateRef<TemplateContext<object>>>("selectAll");
    private readonly selectRow =
        viewChild.required<TemplateRef<TemplateContext<CellTemplateProps>>>(
            "selectRow",
        );
    private readonly editor =
        viewChild.required<TemplateRef<TemplateContext<Edit>>>("editor");
    private readonly pages = viewChild.required<TemplateRef<unknown>>("pages");

    readonly #installed = computed(
        () =>
            new Set(
                (this.#primitive.features() ?? []).map(
                    (feature) => feature.name,
                ),
            ),
    );
    protected readonly filtering = computed(() =>
        this.#installed().has("filtering"),
    );

    // The columns as given, plus what the features installed add: the check
    // box column first, the text editor on an editable column without one.
    readonly #shown = computed(() => {
        const installed = this.#installed();
        const columns = this.#primitive.columns() as readonly ColumnOrGroup<
            unknown,
            DataGridNode
        >[];
        const withEditor = (
            entry: ColumnOrGroup<unknown, DataGridNode>,
        ): ColumnOrGroup<unknown, DataGridNode> => {
            if ("children" in entry && entry.children) {
                return { ...entry, children: entry.children.map(withEditor) };
            }
            const column = entry as Column<unknown, DataGridNode>;
            return column.editable && !column.renderEditCell
                ? {
                      ...column,
                      renderEditCell: (edit: Edit) =>
                          templateContent(this.editor(), edit),
                  }
                : column;
        };
        const given = installed.has("editing")
            ? columns.map(withEditor)
            : columns;
        if (
            !installed.has("rowSelection") ||
            this.#selection.rowSelection() === undefined
        ) {
            return given;
        }
        const select: Column<unknown, DataGridNode> = {
            key: SELECT_COLUMN,
            width: 44,
            pinned: installed.has("columnPinning") ? "start" : undefined,
            meta: { filterable: false },
            renderHeaderCell: (props) =>
                templateContent(this.selectAll(), props),
            renderCell: (props) => templateContent(this.selectRow(), props),
        };
        return [select, ...given];
    });

    // The keys "select all" covers: the rows given (a page of rows in
    // memory), but the ones that cannot be selected.
    protected readonly selectable = computed((): readonly RowKey[] => {
        const keep = this.#selection.isRowSelectable();
        const rowKey = this.#primitive.rowKey();
        const rows =
            this.#root.localRows()?.props.rows ?? this.#primitive.rows() ?? [];
        return rows.flatMap((row, index) =>
            !keep || keep(row, index)
                ? [rowKey ? rowKey(row, index) : index]
                : [],
        );
    });

    constructor() {
        inject(DestroyRef).onDestroy(
            this.#primitive.addPropsSource(() => ({ columns: this.#shown() })),
        );
    }

    ngOnInit(): void {
        // the pages, after the Root: its next sibling
        if (this.#installed().has("pagination")) {
            this.#container.createEmbeddedView(this.pages());
        }
    }

    protected titleOf(cell: HeaderCellInfo): string {
        return `${this.#id}-${cell.key}`;
    }
}
