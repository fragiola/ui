import { Component, computed, ElementRef, inject, input } from "@angular/core";
import {
    type AreaName,
    PivotTableAreaItem,
} from "@fragiola/pivot-table-angular";
import { FIELDS, fieldLabel } from "#/blocks/data-04/data";
import { cn } from "#/lib/cn";
import { PIVOT_TABLE } from "#/ui/pivot-table";

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const AREAS: { area: AreaName; label: string }[] = [
    { area: "unused", label: "Fields" },
    { area: "rows", label: "Rows" },
    { area: "cols", label: "Columns" },
    { area: "values", label: "Values" },
];

/** React's useId: a unique prefix per field list. */
let ids = 0;

// The pivot's field list, beside the report: the fields not in use, the
// rows, the columns and the values, each a labelled area of chips — a
// field with its filter, a value with its aggregator menu. Drag a field to
// another area, or press Space on it, the arrows, then Enter. It is its
// own `pivot` container, so its areas stack in a narrow column and sit two
// by two, then four abreast, when it spans the block.
//
// The host is the `<aside>` (`<aside fuiFieldList>`); React's `headingRef`
// is `focusHeading()`, which the block calls. React's area render function
// is the Area's own content here: its chips (the package's
// `*pivotTableAreaItem`), "None" while it has none, and the line where a
// drag would drop.
@Component({
    selector: "[fuiFieldList]",
    imports: [PIVOT_TABLE, PivotTableAreaItem],
    host: {
        "[class]": "classes()",
        "[attr.aria-labelledby]": "titleId",
    },
    template: `
        <div [class]="intro">
            <h2 [id]="titleId" tabindex="-1" [class]="heading">Report fields</h2>
            <p [class]="hint">Drag a field between the areas, or press Space on it, then the arrows and Enter.</p>
        </div>
        <div fuiPivotTableAreas>
            @for (each of areas; track each.area) {
                <div fuiPivotTableZone>
                    <span fuiPivotTableAreaLabel [id]="prefix + '-' + each.area">{{ each.label }}</span>
                    <div [fuiPivotTableArea]="each.area" [attr.aria-labelledby]="prefix + '-' + each.area" #zone="fuiPivotTableArea">
                        @if (each.area === "values") {
                            <div *pivotTableAreaItem="let item" [fuiPivotTableValue]="item"><span fuiPivotTableValueMenu [valueId]="item" [fields]="fields"></span></div>
                        } @else {
                            <div *pivotTableAreaItem="let item" [fuiPivotTableField]="item"><span fuiPivotTableFieldLabel>{{ label(item) }}</span><span fuiPivotTableFieldFilter [field]="item" [label]="label(item)"></span></div>
                        }
                        @if (zone.state().empty) {<span fuiPivotTableAreaEmpty>None</span>}
                        <span fuiPivotTableDropIndicator></span>
                    </div>
                </div>
            }
        </div>
    `,
})
export class FieldList {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("@container/pivot flex min-w-0 flex-col gap-3", this.userClass()),
    );
    protected readonly prefix = `data-04-fields-${++ids}`;
    protected readonly titleId = `${this.prefix}-title`;
    protected readonly intro = "flex flex-col gap-1";
    protected readonly heading = "font-semibold outline-none";
    protected readonly hint = "text-xs text-palette-accent/85";
    protected readonly areas = AREAS;
    protected readonly fields = FIELDS;
    readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

    protected label(name: string): string {
        return fieldLabel(name);
    }

    /** Focuses the heading. */
    focusHeading(): void {
        this.#host.nativeElement.querySelector<HTMLElement>("h2")?.focus();
    }
}

// What follows the pointer while a field is dragged: its chip. The
// DragPreview part renders the chip's box and data-04.ts's `<ng-template
// let-drag>` inside it its label, which this gives (React's renderPreview
// returns the whole element).
export function renderPreview(state: { readonly field: string }): string {
    return fieldLabel(state.field);
}
