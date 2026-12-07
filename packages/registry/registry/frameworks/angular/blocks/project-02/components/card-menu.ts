import { Component, computed, input, output } from "@angular/core";
import {
    LucideArrowRight,
    LucideCopy,
    LucideEllipsis,
    LucidePencil,
    LucideTrash2,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { type Card, COLUMNS, type ColumnId } from "#/blocks/project-02/data";
import { DROPDOWN_MENU } from "#/ui/dropdown-menu";

// A card's actions: open it, move it to another column (the way to move
// without dragging), duplicate it, delete it. The trigger is named after
// the card, so a screen reader hears whose actions they are. React's
// callbacks are outputs (`open`, `move`, `duplicate`, `delete`). A
// component that renders the button and its menu (`contents`).
@Component({
    selector: "[fuiCardMenu]",
    imports: [
        CLICKABLE,
        DROPDOWN_MENU,
        LucideArrowRight,
        LucideCopy,
        LucideEllipsis,
        LucidePencil,
        LucideTrash2,
    ],
    host: { class: "contents" },
    template: `
        <ng-container fuiDropdownMenuRoot>
            <button
                fuiDropdownMenuTrigger
                fuiClickableButton
                variant="icon"
                shape="square"
                size="sm"
                [class]="trigger"
                [attr.aria-label]="'Actions for ' + card().title"
            >
                <svg lucideEllipsis></svg>
            </button>
            <ng-template fuiDropdownMenuContent align="end">
                <div fuiDropdownMenuItem (click)="open.emit()">
                    <svg lucidePencil></svg>
                    <span>Edit</span>
                </div>
                <div fuiDropdownMenuSeparator></div>
                <div fuiDropdownMenuGroup>
                    <div fuiDropdownMenuLabel>Move to</div>
                    @for (each of others(); track each.id) {
                        <div fuiDropdownMenuItem (click)="move.emit(each.id)">
                            <svg lucideArrowRight [class]="mirror"></svg>
                            <span>{{ each.name }}</span>
                        </div>
                    }
                </div>
                <div fuiDropdownMenuSeparator></div>
                <div fuiDropdownMenuItem (click)="duplicate.emit()">
                    <svg lucideCopy></svg>
                    <span>Duplicate</span>
                </div>
                <div fuiDropdownMenuItem [class]="danger" (click)="delete.emit()">
                    <svg lucideTrash2></svg>
                    <span>Delete</span>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class CardMenu {
    readonly card = input.required<Card>();
    readonly column = input.required<ColumnId>();
    readonly open = output<void>();
    readonly move = output<ColumnId>();
    readonly duplicate = output<void>();
    readonly delete = output<void>();
    protected readonly trigger = "-me-1.5 -mt-1";
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly danger = "palette-danger";
    protected readonly others = computed(() =>
        COLUMNS.filter((each) => each.id !== this.column()),
    );
}
