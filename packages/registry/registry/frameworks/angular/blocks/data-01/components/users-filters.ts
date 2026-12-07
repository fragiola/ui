import { Component, computed, input, output } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { type Filters, NO_FILTERS } from "#/blocks/data-01/components/filters";
import { ROLES, STATUSES } from "#/blocks/data-01/data";
import { FIELD } from "#/ui/field";
import { SEARCH_FIELD } from "#/ui/search-field";
import { SELECT } from "#/ui/select";

// Fragiola Primitives' Select takes its items as a list (React's takes a map).
const ROLE_ITEMS = [
    { value: "all", label: "All roles" },
    ...ROLES.map((role) => ({ value: role, label: role })),
];
const STATUS_ITEMS = [
    { value: "all", label: "All statuses" },
    ...STATUSES.map((status) => ({ value: status, label: status })),
];

// The search (a name or an email) and the role and status filters above
// the grid, with a reset while any of them is set. One row once the block
// is 36rem wide; narrower, the search takes the full width and the selects
// share the next. React's `onChange` is the `change` output. A component
// that renders the search landmark (`contents`).
@Component({
    selector: "[fuiUsersFilters]",
    imports: [CLICKABLE, FIELD, SEARCH_FIELD, SELECT],
    host: { class: "contents" },
    template: `
        <search aria-label="Filter users" [class]="row">
            <div fuiFieldRow [class]="searchRow">
                <div fuiSearchFieldRoot [value]="filters().query" (valueChange)="set({ query: $event })">
                    <span fuiSearchFieldIcon></span>
                    <input fuiSearchFieldInput aria-label="Search users" placeholder="Search by name or email…" />
                    <button fuiSearchFieldClearButton aria-label="Clear search"></button>
                </div>
            </div>
            <ng-container fuiSelectRoot [items]="roleItems" [value]="filters().role" (valueChange)="set({ role: text($event) })">
                <button fuiSelectTrigger aria-label="Role" [class]="trigger">
                    <span fuiSelectValue></span>
                </button>
                <ng-template fuiSelectContent>
                    @for (item of roleItems; track item.value) {
                        <div fuiSelectItem [value]="item.value">{{ item.label }}</div>
                    }
                </ng-template>
            </ng-container>
            <ng-container fuiSelectRoot [items]="statusItems" [value]="filters().status" (valueChange)="set({ status: text($event) })">
                <button fuiSelectTrigger aria-label="Status" [class]="trigger">
                    <span fuiSelectValue></span>
                </button>
                <ng-template fuiSelectContent>
                    @for (item of statusItems; track item.value) {
                        <div fuiSelectItem [value]="item.value">{{ item.label }}</div>
                    }
                </ng-template>
            </ng-container>
            @if (filtered()) {
                <button fuiClickableButton variant="ghost" size="sm" (click)="change.emit(none)">Reset</button>
            }
        </search>
    `,
})
export class UsersFilters {
    readonly filters = input.required<Filters>();
    readonly change = output<Filters>();
    protected readonly row = "flex flex-wrap items-center gap-2";
    protected readonly searchRow = "w-full @xl:w-64";
    protected readonly trigger = "w-36 flex-1 @xl:flex-none";
    protected readonly none = NO_FILTERS;
    protected readonly roleItems = ROLE_ITEMS;
    protected readonly statusItems = STATUS_ITEMS;
    protected readonly filtered = computed(() => {
        const filters = this.filters();
        return (
            filters.query !== "" ||
            filters.role !== NO_FILTERS.role ||
            filters.status !== NO_FILTERS.status
        );
    });

    protected set(patch: Partial<Filters>): void {
        this.change.emit({ ...this.filters(), ...patch });
    }

    protected text(value: unknown): string {
        return String(value);
    }
}
