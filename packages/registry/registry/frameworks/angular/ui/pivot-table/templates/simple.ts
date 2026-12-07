import { Component, computed, inject, input, output } from "@angular/core";
import {
    type Aggregator,
    type Announcement,
    type AnyFeature,
    type AreaName,
    type CellState,
    type FieldConfig,
    injectPivotTableState,
    PivotTableAreaItem as PivotTableAreaItemPrimitive,
    type PivotTableDocument,
    type PivotTableDocumentJson,
    type PivotTableModel,
    type PivotTableRef,
    PivotTableRowCell as PivotTableRowCellPrimitive,
    type RecordsInput,
} from "@fragiola/pivot-table-angular";
import { dragAndDrop } from "@fragiola/pivot-table-angular/drag-and-drop";
import type { cn } from "#/lib/cn";
import { PivotTableFieldFilter } from "#/ui/pivot-table/controls/field-filter";
import { PivotTableToggle } from "#/ui/pivot-table/controls/toggle";
import { PivotTableValueMenu } from "#/ui/pivot-table/controls/value-menu";
import {
    AREA_LABELS,
    type FieldLabels,
    fieldLabel,
    formatValue,
    headerLabel,
    TABLE_LABEL,
} from "#/ui/pivot-table/labels";
import {
    PivotTableAreaEmpty,
    PivotTableAreaLabel,
    PivotTableFieldLabel,
    PivotTableFrame,
    PivotTableHeaderLabel,
    PivotTableZone,
} from "#/ui/pivot-table/layout";
import {
    PivotTableArea,
    PivotTableAreas,
    PivotTableBody,
    PivotTableCell,
    PivotTableCols,
    PivotTableCorner,
    PivotTableDragPreview,
    PivotTableDropIndicator,
    PivotTableField,
    PivotTableHead,
    PivotTableHeaderCell,
    PivotTableRoot,
    PivotTableRow,
    PivotTableRows,
    PivotTableTable,
    PivotTableValue,
} from "#/ui/pivot-table/parts";

// PivotTable.Template.Simple, in Angular (React's: ui/pivot-table/
// templates/simple.tsx) — a whole pivot table in one line, from its
// records and fields:
//
//   readonly fields = [
//       { name: "region", label: "Region" },
//       { name: "year", label: "Year" },
//       { name: "revenue", label: "Revenue", areas: ["values"] },
//   ];
//   <div fuiPivotTableTemplateSimple
//       [records]="sales"
//       [fields]="fields"
//       [defaultConfig]="{ version: 1, rows: ['region'], cols: ['year'],
//           values: [{ id: 'revenue', aggregator: 'sum', fields: ['revenue'] }] }"
//       aria-label="Revenue by region and year"></div>
//
// The field list — the four areas (Fields, Rows, Columns, Values), each a
// labelled zone of chips: a field with its filter, a value with its menu,
// "None" in an empty one, a drop indicator in each — over the table in its
// frame: the corner, the column and row headers (a group's with its
// collapse toggle, a compact row header indented by its depth) and the
// value cells, formatted by their aggregator's kind. With dragAndDrop() in
// `features` (the default when none are given) the fields drag between the
// areas, with the field's chip following the pointer. It is assembled from
// the PIVOT_TABLE parts and nothing else: a pivot that outgrows it (other
// words, a toolbar, the areas framing the table) copies this file and
// edits the parts. Other templates are examples to copy, never registry
// code.
//
// A component whose host is `contents`, rendering the Root inside it: the
// Root's `features` default to dragAndDrop() here, which a directive
// composed on the consumer's element could not default. The rows are a
// component of this file on each `tr` (as Vue's simple row), so each
// line's cells live in the row's own view: the package keeps a row's view
// while its line stays.
//
// The model: the Root makes it from `records`, `fields` and
// `defaultConfig` (or `[(config)]`), with `features` and `aggregators`,
// read once at mount — or a `model` of the app's own is forwarded. Every
// change of the document emits `configChange` with it, for storage or a
// server (React's onConfigChange).
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance inputs — no variant, size, color, density, layout.
// 3. One class, going to the main piece (Root): the palette channel.
//
// Ceiling of 7 inputs; it uses 6: records, fields, defaultConfig,
// configChange, aria-label (the table's name, TABLE_LABEL unless given)
// and class. Root's own inputs — config, model, features, aggregators,
// pivotTableRef, (announce) — are behaviour, forwarded to it, not
// template configuration.
//
// Names: each area by its label; a field's filter "Filter <field>"; a
// group's toggle "Collapse <key>" / "Expand <key>"; a total "Total", a
// subtotal line "<key> total", the missing key "(blank)". The words are the
// layer's English defaults (../labels.ts).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The fields: the model's, and their labels (`label`, else the name). */
type LabelledFields = readonly (FieldConfig & { readonly label?: string })[];

const DEFAULT_FEATURES = [dragAndDrop()];

/** Each template's own id, for its areas' labels. */
let nextId = 0;

const AREAS: readonly AreaName[] = ["unused", "rows", "cols", "values"];

/** The template's fields' labels, as its parts read them. */
abstract class SimpleLabels {
    abstract readonly labels: () => FieldLabels;
}

/**
 * A header's label, after its collapse toggle when it is a group, on its
 * HeaderCell's `th`. The label is a selection of the model: the header
 * renders again only when it changes.
 */
@Component({
    selector: "[fuiPivotTableSimpleHeader]",
    imports: [PivotTableHeaderLabel, PivotTableToggle],
    template: `<span fuiPivotTableHeaderLabel><span fuiPivotTableToggle [header]="state()" [label]="label()"></span>{{ label() }}</span>`,
})
class SimpleHeader {
    protected readonly state = inject(PivotTableHeaderCell).state;
    readonly #labels = inject(SimpleLabels);
    protected readonly label = injectPivotTableState((model) =>
        headerLabel(
            this.#labels.labels(),
            model.get("pivot-table-json"),
            this.state(),
        ),
    );
}

/** A row's parts, on the row's `tr`: the corner, the headers and the cells. */
@Component({
    selector: "[fuiPivotTableSimpleRow]",
    imports: [
        PivotTableRowCellPrimitive,
        PivotTableCorner,
        PivotTableHeaderCell,
        PivotTableCell,
        SimpleHeader,
    ],
    template: `<ng-container *pivotTableRowCell="let cell">@if (cell.part === "corner") {<td fuiPivotTableCorner></td>} @else if (cell.part === "header-cell") {<th [fuiPivotTableHeaderCell]="cell" fuiPivotTableSimpleHeader></th>} @else {<td [fuiPivotTableCell]="cell" #value="fuiPivotTableCell">{{ format(value.state()) }}</td>}</ng-container>`,
})
class SimpleRow {
    protected format(state: CellState): string {
        return formatValue(state.value, state.kind);
    }
}

@Component({
    selector: "[fuiPivotTableTemplateSimple]",
    imports: [
        PivotTableAreaItemPrimitive,
        PivotTableRoot,
        PivotTableAreas,
        PivotTableZone,
        PivotTableAreaLabel,
        PivotTableArea,
        PivotTableAreaEmpty,
        PivotTableDropIndicator,
        PivotTableField,
        PivotTableFieldLabel,
        PivotTableFieldFilter,
        PivotTableValue,
        PivotTableValueMenu,
        PivotTableFrame,
        PivotTableTable,
        PivotTableHead,
        PivotTableCols,
        PivotTableBody,
        PivotTableRows,
        PivotTableRow,
        PivotTableDragPreview,
        SimpleRow,
    ],
    providers: [
        {
            provide: SimpleLabels,
            useFactory: (): SimpleLabels => {
                const simple = inject(PivotTableTemplateSimple);
                return { labels: () => simple.labels() };
            },
        },
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `<div [fuiPivotTableRoot]="model()" [records]="records()" [fields]="fields()" [defaultConfig]="defaultConfig()" [config]="config()" [features]="features() ?? defaultFeatures" [aggregators]="aggregators()" [pivotTableRef]="pivotTableRef()" (configChange)="configChange.emit($event)" (announce)="announce.emit($event)" [class]="userClass()">
        <div fuiPivotTableAreas>
            @for (area of areas; track area) {
                <div fuiPivotTableZone>
                    <span fuiPivotTableAreaLabel [id]="id + '-' + area">{{ areaLabels[area] }}</span>
                    <div [fuiPivotTableArea]="area" [attr.aria-labelledby]="id + '-' + area" #zone="fuiPivotTableArea">
                        @if (area === "values") {
                            <div *pivotTableAreaItem="let item" [fuiPivotTableValue]="item"><span fuiPivotTableValueMenu [valueId]="item" [fields]="labels()"></span></div>
                        } @else {
                            <div *pivotTableAreaItem="let item" [fuiPivotTableField]="item"><span fuiPivotTableFieldLabel>{{ label(item) }}</span><span fuiPivotTableFieldFilter [field]="item" [label]="label(item)"></span></div>
                        }
                        @if (zone.state().empty) {<span fuiPivotTableAreaEmpty>None</span>}
                        <span fuiPivotTableDropIndicator></span>
                    </div>
                </div>
            }
        </div>
        <div fuiPivotTableFrame>
            <table fuiPivotTableTable [attr.aria-label]="ariaLabel() ?? tableLabel">
                <thead fuiPivotTableHead><tr *fuiPivotTableCols="let rowIndex" [fuiPivotTableRow]="rowIndex" fuiPivotTableSimpleRow></tr></thead>
                <tbody fuiPivotTableBody><tr *fuiPivotTableRows="let row" [fuiPivotTableRow]="row.rowIndex" fuiPivotTableSimpleRow></tr></tbody>
            </table>
        </div>
        <div fuiPivotTableDragPreview><ng-template let-drag><span fuiPivotTableFieldLabel>{{ label(drag.field) }}</span></ng-template></div>
    </div>`,
})
export class PivotTableTemplateSimple {
    /** The records: a new array (by identity) is applied. */
    readonly records = input<RecordsInput | undefined>(undefined);
    /**
     * The fields: the model's (their datatype, the areas they may take) and
     * their labels (`label`, else the name).
     */
    readonly fields = input<LabelledFields | undefined>(undefined);
    /** The document the Root's model starts from (uncontrolled). */
    readonly defaultConfig = input<
        PivotTableDocumentJson | PivotTableDocument | undefined
    >(undefined);
    /** The document after every change of it (React's onConfigChange). */
    readonly configChange = output<PivotTableDocument>();
    /** The table's name (default: TABLE_LABEL, ../labels.ts). */
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    /** To the Root: the palette channel. */
    readonly userClass = input<ClassValue>("", { alias: "class" });

    // Behaviour, forwarded to the Root.
    /** A model of the app's own, instead of the one the Root makes. */
    readonly model = input<PivotTableModel | undefined>(undefined);
    /** The document, controlled (`[(config)]`). */
    readonly config = input<
        PivotTableDocumentJson | PivotTableDocument | undefined
    >(undefined);
    /** The Root's features (default: dragAndDrop()). */
    readonly features = input<readonly AnyFeature[] | undefined>(undefined);
    readonly aggregators = input<readonly Aggregator<unknown>[] | undefined>(
        undefined,
    );
    readonly pivotTableRef = input<PivotTableRef | undefined>(undefined);
    /** What the engine announces, for the app's live region. */
    readonly announce = output<Announcement>();

    protected readonly id = `pivot-table-${nextId++}`;
    protected readonly areas = AREAS;
    protected readonly areaLabels = AREA_LABELS;
    protected readonly tableLabel = TABLE_LABEL;
    protected readonly defaultFeatures = DEFAULT_FEATURES;
    readonly labels = computed(() => (this.fields() ?? []) as FieldLabels);

    protected label(field: string): string {
        return fieldLabel(this.labels(), field);
    }
}
