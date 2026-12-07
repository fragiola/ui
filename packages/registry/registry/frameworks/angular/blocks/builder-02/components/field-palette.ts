import { Component, input, output } from "@angular/core";
import type { GridLayoutRef } from "@fragiola/grid-layout-angular";
import {
    LucideCalendar,
    LucideChevronDown,
    LucideCircleDot,
    LucideDynamicIcon,
    type LucideIcon,
    LucideLetterText,
    LucideMail,
    LucideSquareCheck,
    LucideText,
    LucideToggleRight,
} from "@lucide/angular";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    KIND_ORDER,
} from "#/blocks/builder-02/data";
import { GRID_LAYOUT } from "#/ui/grid-layout";
import { Kbd } from "#/ui/kbd";

const ICONS: Record<FieldKind, LucideIcon> = {
    shortText: LucideText,
    email: LucideMail,
    longText: LucideLetterText,
    dropdown: LucideChevronDown,
    radios: LucideCircleDot,
    checkbox: LucideSquareCheck,
    switch: LucideToggleRight,
    date: LucideCalendar,
};

// Each kind's drag source: what it is, how it is drawn and named.
const SOURCES = KIND_ORDER.map((kind) => ({
    kind,
    title: FIELD_KINDS[kind].title,
    label: `${FIELD_KINDS[kind].title} field`,
    icon: ICONS[kind],
}));

// The kinds of field to add. Each is a drag source outside the canvas (it
// takes the canvas's `gridLayoutRef`): drag one to where it goes, click or
// tap it to add it at the end, or focus it, press Enter, place it with the
// arrows and press Enter again. React's `onAppend` is the `(append)`
// output. The host is the `<aside>` (`<aside fuiFieldPalette>`).
@Component({
    selector: "[fuiFieldPalette]",
    imports: [GRID_LAYOUT, Kbd, LucideDynamicIcon],
    host: {
        class: "flex flex-col gap-3 p-4",
        "[attr.aria-labelledby]": "hintId() + '-title'",
    },
    template: `
        <h2 [id]="hintId() + '-title'" [class]="title">Fields</h2>
        <ul [class]="list">
            @for (source of sources; track source.kind) {
                <li [class]="entry">
                    <div
                        [fuiGridLayoutDragSource]="item"
                        [gridLayoutRef]="gridLayoutRef()"
                        [itemId]="nextId()"
                        [data]="source.kind"
                        [attr.aria-label]="source.label"
                        [attr.aria-describedby]="hintId()"
                        [class]="sourceClass"
                        (pointerdown)="press($event)"
                        (click)="click($event, source.kind)"
                    >
                        <svg [lucideIcon]="source.icon" aria-hidden="true"></svg>
                        <span [class]="name">{{ source.title }}</span>
                    </div>
                </li>
            }
        </ul>
        <p [id]="hintId()" [class]="hint">
            Click a field to add it at the end, or drag it into place. With the keyboard, press <kbd fuiKbd>Enter</kbd> on a field, move it with the arrows and press <kbd fuiKbd>Enter</kbd> again; on a card, <kbd fuiKbd>Space</kbd> grabs it to reorder.
        </p>
    `,
})
export class FieldPalette {
    readonly gridLayoutRef = input.required<GridLayoutRef>();
    readonly nextId = input.required<string>();
    readonly hintId = input.required<string>();
    readonly append = output<FieldKind>();
    protected readonly sources = SOURCES;
    protected readonly item = { w: 1, h: FIELD_ROWS };
    protected readonly title = "text-sm font-medium";
    protected readonly list =
        "grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2";
    protected readonly entry = "min-w-0";
    protected readonly sourceClass = "w-full";
    protected readonly name = "truncate";
    protected readonly hint = "text-xs text-palette-accent/85";
    // A click that ends a drag is not a click: it moved.
    #pressed = { x: 0, y: 0 };

    protected press(event: PointerEvent): void {
        this.#pressed = { x: event.clientX, y: event.clientY };
    }

    protected click(event: MouseEvent, kind: FieldKind): void {
        const moved =
            Math.abs(event.clientX - this.#pressed.x) +
            Math.abs(event.clientY - this.#pressed.y);
        if (moved < 4) this.append.emit(kind);
    }
}
