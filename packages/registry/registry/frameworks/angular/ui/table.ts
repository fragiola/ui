import { Component, computed, Directive, input } from "@angular/core";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Table — semantic HTML with palette roles, in Angular (React's:
// ui/table.tsx). No primitive, no family: `line` for the grid, `soft` for
// the header, `contrast` for header text, `accent/85` for body text; a
// row's hover and the selected row (`data-state="selected"`) are `soft`.
//
// The Root renders markup of its own, React's wrapper that scrolls a wide
// table sideways on a small screen, around the `<table>`: it is a component
// on the consumer's `<div>` (the wrapper), its template the `<table>` the
// consumer's parts are projected into, and the consumer's `class` lands on
// the table, as in React. Every other part is a directive on the consumer's
// own element:
//
//   <div fuiTableRoot>                       the scroll wrapper, the <table> inside
//     <caption fuiTableCaption>
//     <thead fuiTableHeader><tr fuiTableRow><th fuiTableHead>
//     <tbody fuiTableBody><tr fuiTableRow [attr.data-state]="…"><td fuiTableCell>
//     <tfoot fuiTableFooter>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class TablePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** The scroll wrapper (the host) and the `<table>` (`data-slot="table"`, the consumer's `class`). */
@Component({
    selector: "[fuiTableRoot]",
    host: { class: "relative w-full overflow-auto" },
    template: `<table data-slot="table" [class]="classes()"><ng-content /></table>`,
})
export class TableRoot extends TablePart {
    protected readonly own = "w-full caption-bottom text-sm";
}

@Directive({
    selector: "[fuiTableHeader]",
    host: { "data-slot": "table-header", "[class]": "classes()" },
})
export class TableHeader extends TablePart {
    protected readonly own = "bg-palette-soft [&_tr]:border-b";
}

@Directive({
    selector: "[fuiTableBody]",
    host: { "data-slot": "table-body", "[class]": "classes()" },
})
export class TableBody extends TablePart {
    protected readonly own = "[&_tr:last-child]:border-0";
}

@Directive({
    selector: "[fuiTableFooter]",
    host: { "data-slot": "table-footer", "[class]": "classes()" },
})
export class TableFooter extends TablePart {
    protected readonly own =
        "border-t border-palette-line bg-palette-soft font-medium";
}

@Directive({
    selector: "[fuiTableRow]",
    host: { "data-slot": "table-row", "[class]": "classes()" },
})
export class TableRow extends TablePart {
    protected readonly own = cn(
        foundation.hoverRow(),
        foundation.selected(),
        "border-b border-palette-line transition-colors duration-150",
    );
}

@Directive({
    selector: "[fuiTableHead]",
    host: { "data-slot": "table-head", "[class]": "classes()" },
})
export class TableHead extends TablePart {
    protected readonly own =
        "h-10 px-3 text-start align-middle font-medium text-palette-contrast";
}

@Directive({
    selector: "[fuiTableCell]",
    host: { "data-slot": "table-cell", "[class]": "classes()" },
})
export class TableCell extends TablePart {
    protected readonly own = "p-3 align-middle text-palette-accent/85";
}

@Directive({
    selector: "[fuiTableCaption]",
    host: { "data-slot": "table-caption", "[class]": "classes()" },
})
export class TableCaption extends TablePart {
    protected readonly own = "mt-4 text-sm text-palette-accent/85";
}

/** Table's directives, for a component's `imports`. */
export const TABLE = [
    TableRoot,
    TableHeader,
    TableBody,
    TableFooter,
    TableRow,
    TableHead,
    TableCell,
    TableCaption,
] as const;
