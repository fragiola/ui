import { Component, computed, input, output } from "@angular/core";
import {
    LucideEllipsis,
    LucidePencil,
    LucidePower,
    LucideTrash2,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import type { User } from "#/blocks/data-01/data";
import { DROPDOWN_MENU } from "#/ui/dropdown-menu";
import { TOOLTIP } from "#/ui/tooltip";

// A row's actions: edit (the drawer), suspend or reactivate, and delete
// (its confirmation). The trigger is named after the row's user, so a
// screen reader hears whose actions they are. The owner cannot be
// suspended or deleted. React's callbacks are outputs (`edit`, `delete`,
// `suspend`). A component that renders the button and its menu
// (`contents`).
@Component({
    selector: "[fuiUserActions]",
    // TOOLTIP before DROPDOWN_MENU: on the trigger they share, the later part's
    // data-slot is the element's, and React's is the outermost trigger's.
    imports: [
        CLICKABLE,
        TOOLTIP,
        DROPDOWN_MENU,
        LucideEllipsis,
        LucidePencil,
        LucidePower,
        LucideTrash2,
    ],
    host: { class: "contents" },
    template: `
        <ng-container fuiTooltipRoot>
            <ng-container fuiDropdownMenuRoot>
                <button
                    fuiDropdownMenuTrigger
                    fuiTooltipTrigger
                    fuiClickableButton
                    variant="icon"
                    shape="square"
                    size="sm"
                    [attr.aria-label]="'Actions for ' + user().name"
                >
                    <svg lucideEllipsis></svg>
                </button>
                <ng-template fuiDropdownMenuContent align="end">
                    <div fuiDropdownMenuItem (click)="edit.emit(user())">
                        <svg lucidePencil></svg>
                        <span>Edit</span>
                    </div>
                    <div fuiDropdownMenuItem [disabled]="owner()" (click)="suspend.emit(user())">
                        <svg lucidePower></svg>
                        <span>{{ user().status === "Suspended" ? "Reactivate" : "Suspend" }}</span>
                    </div>
                    <div fuiDropdownMenuSeparator></div>
                    <div fuiDropdownMenuItem [disabled]="owner()" [class]="danger" (click)="delete.emit(user())">
                        <svg lucideTrash2></svg>
                        <span>Delete</span>
                    </div>
                </ng-template>
            </ng-container>
            <ng-template fuiTooltipContent>Actions</ng-template>
        </ng-container>
    `,
})
export class UserActions {
    readonly user = input.required<User>();
    readonly edit = output<User>();
    readonly delete = output<User>();
    readonly suspend = output<User>();
    protected readonly danger = "palette-danger";
    protected readonly owner = computed(() => this.user().role === "Owner");
}
