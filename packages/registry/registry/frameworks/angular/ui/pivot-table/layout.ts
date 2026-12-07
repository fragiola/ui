import { computed, Directive, input } from "@angular/core";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// The layout pieces the package leaves to the app, in Angular (React's:
// ui/pivot-table/layout.tsx): each a directive on the consumer's own
// element, wearing its `pivot` member merged with the consumer's `class`:
//
//   PivotTableFrame        the table's scroll frame (`sheet`'s): put the
//                          Table in it. With virtualization() it is the
//                          element that scrolls: give it a height, and the
//                          feature its `scrollElement`.
//   PivotTableZone         an area with its label above it.
//   PivotTableAreaLabel    an area's label (give it an `id`, the Area
//                          `aria-labelledby` it).
//   PivotTableAreaEmpty    what an empty area says, inside it.
//   PivotTableFieldLabel   a field's or a value's label, truncated, inside
//                          its chip.
//   PivotTableHeaderLabel  a header cell's content: its Toggle and its
//                          label, on one line.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A layout piece's class: its member's (`own`) merged with the consumer's. */
@Directive({ host: { "[class]": "classes()" } })
abstract class LayoutPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: string;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiPivotTableFrame]",
    host: { "data-slot": "pivot-table-frame" },
})
export class PivotTableFrame extends LayoutPart {
    protected readonly own = pivot.frame();
}

@Directive({
    selector: "[fuiPivotTableZone]",
    host: { "data-slot": "pivot-table-zone" },
})
export class PivotTableZone extends LayoutPart {
    protected readonly own = pivot.zone();
}

@Directive({
    selector: "[fuiPivotTableAreaLabel]",
    host: { "data-slot": "pivot-table-area-label" },
})
export class PivotTableAreaLabel extends LayoutPart {
    protected readonly own = pivot.areaLabel();
}

@Directive({
    selector: "[fuiPivotTableAreaEmpty]",
    host: { "data-slot": "pivot-table-area-empty" },
})
export class PivotTableAreaEmpty extends LayoutPart {
    protected readonly own = pivot.areaEmpty();
}

@Directive({
    selector: "[fuiPivotTableFieldLabel]",
    host: { "data-slot": "pivot-table-field-label" },
})
export class PivotTableFieldLabel extends LayoutPart {
    protected readonly own = pivot.fieldLabel();
}

@Directive({
    selector: "[fuiPivotTableHeaderLabel]",
    host: { "data-slot": "pivot-table-header-label" },
})
export class PivotTableHeaderLabel extends LayoutPart {
    protected readonly own = pivot.headerLabel();
}
