import { Component, input, output } from "@angular/core";
import {
    type DropDetails,
    type GridLayoutRef,
    injectGridLayoutEvents,
    type Layout,
} from "@fragiola/grid-layout-angular";
import { LucideSlidersHorizontal, LucideX } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    type FormField,
} from "#/blocks/builder-02/data";
import { GRID_LAYOUT } from "#/ui/grid-layout";
import { Toggle } from "#/ui/toggle";
import { TOOLTIP } from "#/ui/tooltip";

function summary(field: FormField): string {
    const parts = [FIELD_KINDS[field.kind].title];
    if (field.required) parts.push("required");
    if (FIELD_KINDS[field.kind].options)
        parts.push(
            `${field.options.length} option${field.options.length === 1 ? "" : "s"}`,
        );
    return parts.join(" · ");
}

// Says each step of a reorder in the form's words: a field's place is its
// position in the form, not a cell. Mounted inside the grid's root
// (`<span fuiAnnouncer>`, a `contents` host); renders nothing.
@Component({
    selector: "[fuiAnnouncer]",
    host: { class: "contents" },
    template: "",
})
class Announcer {
    readonly fields = input.required<Record<string, FormField>>();
    /** What to say (React's `onMessage`). */
    readonly message = output<string>();

    constructor() {
        injectGridLayoutEvents((event) => {
            const say = (text: string) => this.message.emit(text);
            const name = event.external
                ? `New ${FIELD_KINDS[event.data as FieldKind]?.title ?? "field"}`
                : this.fields()[event.itemId]?.label || "Field";
            const position = `position ${Math.floor(event.item.y / FIELD_ROWS) + 1} of ${event.layout.length}`;
            const keyboard = event.source === "keyboard";
            if (event.type === "grab")
                say(
                    `${name} grabbed, ${position}. Up and down move it, Enter drops it, Escape puts it back.`,
                );
            else if (event.type === "cancel" || event.type === "drop-cancel")
                say(`${name} put back.`);
            else if (event.type === "move" && keyboard && !event.refused)
                say(`${name}, ${position}.`);
            else if (
                (event.type === "drop" || event.type === "drag-stop") &&
                !event.refused &&
                !event.outside
            )
                say(`${name} dropped at ${position}.`);
        });
    }
}

// The form's fields, top to bottom, as cards on a one-column Grid Layout:
// vertical compaction closes every gap, so a card dragged above another
// takes its place and the rest move down. Reorder by dragging a card's
// handle, or focus it, press Space, move it with the up and down arrows
// and press Enter. The layout is the block's (controlled: `[layout]` and
// `(layoutChange)`), so the order survives a change of layout between
// phone and desktop. React's `onSelect`, `onRemove`, `onDrop` and
// `onMessage` are the `(select)`, `(remove)`, `(dropped)` and `(message)`
// outputs. The host is the `<section>` (`<section fuiFormCanvas>`).
@Component({
    selector: "[fuiFormCanvas]",
    imports: [
        Announcer,
        CLICKABLE,
        GRID_LAYOUT,
        LucideSlidersHorizontal,
        LucideX,
        Toggle,
        TOOLTIP,
    ],
    host: {
        class: "flex flex-col gap-2 p-2",
        "aria-label": "Form canvas",
    },
    template: `
        @if (layout().length === 0) {
            <p [class]="emptyClass">The form has no fields. Add one from the palette.</p>
        }
        <div
            fuiGridLayoutRoot
            [gridLayoutRef]="gridLayoutRef()"
            [layout]="layout()"
            (layoutChange)="layoutChange.emit($event)"
            [cols]="1"
            [rowHeight]="40"
            [resizable]="false"
            (dropped)="dropped.emit($event)"
            aria-label="Fields, in the form's order"
            [class]="gridClass"
        >
            <span fuiAnnouncer [fields]="fields()" (message)="message.emit($event)"></span>
            <ng-template fuiGridLayoutItems let-item>
                @let field = fields()[item.id];
                @let label = field?.label || "Untitled field";
                <div [fuiGridLayoutItem]="item.id" [attr.aria-label]="label">
                    <div fuiGridLayoutHeader>
                        <div fuiGridLayoutDragHandle [aria-label]="'Move ' + label" [attr.aria-describedby]="hintId()"></div>
                        <span fuiGridLayoutTitle>{{ label }}@if (field?.required) {<span aria-hidden="true"> *</span>}</span>
                        <ng-container fuiTooltipRoot>
                            <button
                                fuiTooltipTrigger
                                fuiToggle
                                size="sm"
                                shape="square"
                                [attr.aria-label]="'Edit ' + label"
                                [pressed]="selectedId() === item.id"
                                (pressedChange)="select.emit($event ? item.id : undefined)"
                            >
                                <svg lucideSlidersHorizontal aria-hidden="true"></svg>
                            </button>
                            <ng-template fuiTooltipContent>Edit</ng-template>
                        </ng-container>
                        <ng-container fuiTooltipRoot>
                            <button
                                fuiTooltipTrigger
                                fuiClickableButton
                                variant="icon"
                                size="sm"
                                shape="square"
                                [class]="removeClass"
                                [attr.aria-label]="'Remove ' + label"
                                (click)="remove.emit(item.id)"
                            >
                                <svg lucideX aria-hidden="true"></svg>
                            </button>
                            <ng-template fuiTooltipContent>Remove</ng-template>
                        </ng-container>
                    </div>
                    <div fuiGridLayoutContent [class]="contentClass">{{ field ? summary(field) : "" }}</div>
                </div>
            </ng-template>
            <div fuiGridLayoutPlaceholder></div>
        </div>
    `,
})
export class FormCanvas {
    readonly gridLayoutRef = input.required<GridLayoutRef>();
    readonly layout = input.required<Layout>();
    readonly fields = input.required<Record<string, FormField>>();
    readonly selectedId = input.required<string | undefined>();
    readonly hintId = input.required<string>();
    readonly layoutChange = output<Layout>();
    readonly select = output<string | undefined>();
    readonly remove = output<string>();
    readonly dropped = output<DropDetails>();
    readonly message = output<string>();
    protected readonly emptyClass = "px-2 pt-2 text-sm text-palette-accent/85";
    protected readonly gridClass = "min-h-32";
    protected readonly removeClass = "-me-2";
    protected readonly contentClass = "text-sm text-palette-accent/85";
    protected readonly summary = summary;
}
