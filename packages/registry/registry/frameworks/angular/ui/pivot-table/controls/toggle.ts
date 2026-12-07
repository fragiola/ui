import { Component, computed, input } from "@angular/core";
import {
    type HeaderCellState,
    PivotTableGroupToggle as PivotTableGroupTogglePrimitive,
} from "@fragiola/pivot-table-angular";
import { LucideChevronRight } from "@lucide/angular";
import { ClickableButton } from "#/atoms/clickable";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// A group header's collapse toggle, in Angular (React's: ui/pivot-table/
// controls/toggle.tsx), on the registry's Clickable: wired by the package's
// `[pivotTableGroupToggle]` (React's `useGroupToggle`: `aria-expanded`,
// `data-expanded` / `data-collapsed`, no tab stop of its own — the table's
// one stop reaches it through its header cell, Enter or Space there — and
// the click that runs `group.toggle`). The tree's chevron, turned while
// expanded.
//
//   <span fuiPivotTableToggle [header]="header.state()" [label]="label"></span>
//
// Give it the header cell's state (HeaderCell's `state()`) and the
// header's label, which names it: "Collapse Europe", "Expand Europe" — or
// an `aria-label` of your own. On a row header that is no group it keeps
// the toggle's room, invisible, so labels line up; on a column header that
// is no group it renders nothing. A component whose host is `contents`:
// which element it renders follows the header.
//
// The button's `tabindex="-1"` is written in the template too: Fragiola
// Primitives' Button (under Clickable) keeps the tabindex its element is
// given and drops one written later, as Base UI's Button takes React's
// `tabIndex` from the toggle's props.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiPivotTableToggle]",
    imports: [
        ClickableButton,
        PivotTableGroupTogglePrimitive,
        LucideChevronRight,
    ],
    host: { class: "contents" },
    template: `@if (header().group) {<button fuiClickableButton variant="icon" shape="square" size="xs" tabindex="-1" [pivotTableGroupToggle]="header()" #toggle="pivotTableGroupToggle" [attr.aria-label]="ariaLabel() ?? (toggle.state().collapsed ? 'Expand ' : 'Collapse ') + label()" [class]="toggleClass()"><svg lucideChevronRight aria-hidden="true"></svg></button>} @else if (header().axis === "rows") {<span aria-hidden="true" [class]="spaceClass()"></span>}`,
})
export class PivotTableToggle {
    /** The header cell's state. */
    readonly header = input.required<HeaderCellState>();
    /** The header's label, which names the toggle. */
    readonly label = input.required<string>();
    /** A name of your own, instead of "Collapse <label>" / "Expand <label>". */
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly toggleClass = computed(() =>
        cn(pivot.toggle(), this.userClass()),
    );
    protected readonly spaceClass = computed(() =>
        cn(pivot.toggleSpace(), this.userClass()),
    );
}
