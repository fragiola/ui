import { Component, computed, input, output } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { type Filters, NO_FILTERS, PEOPLE } from "#/blocks/project-02/data";
import { AVATAR } from "#/ui/avatar";
import { FIELD } from "#/ui/field";
import { SEARCH_FIELD } from "#/ui/search-field";
import { Toggle } from "#/ui/toggle";
import { ToggleGroup } from "#/ui/toggle-group";
import { TOOLTIP } from "#/ui/tooltip";

// The board's filters: a search over the cards' titles and labels, and
// the people (any of the pressed ones on the card), each a toggle with
// their avatar and their name in a tooltip. A reset while any is set.
// React's `onChange` is the `change` output. The host is the `<search>`.
@Component({
    selector: "[fuiBoardFilters]",
    // TOOLTIP after Toggle: on the element they share, the later part's
    // data-slot is the element's, and React's is the Tooltip's trigger (the
    // outermost part, which renders the Toggle).
    imports: [
        CLICKABLE,
        AVATAR,
        FIELD,
        SEARCH_FIELD,
        Toggle,
        ToggleGroup,
        TOOLTIP,
    ],
    host: {
        "aria-label": "Filter cards",
        class: "flex flex-wrap items-center gap-2",
    },
    template: `
        <div fuiFieldRow [class]="searchRow">
            <div fuiSearchFieldRoot [value]="filters().query" (valueChange)="set({ query: $event })">
                <span fuiSearchFieldIcon></span>
                <input fuiSearchFieldInput aria-label="Search cards" placeholder="Search by title or label…" />
                <button fuiSearchFieldClearButton aria-label="Clear search"></button>
            </div>
        </div>
        <div fuiToggleGroup multiple aria-label="Assignees" [value]="people()" (valueChange)="setPeople($event)">
            @for (person of everyone; track person.id) {
                <ng-container fuiTooltipRoot>
                    <button fuiTooltipTrigger fuiToggle [value]="person.id" shape="square" [attr.aria-label]="person.name">
                        <span fuiAvatarRoot aria-hidden="true" [class]="avatar">
                            <span fuiAvatarFallback [class]="avatarText">{{ person.initials }}</span>
                        </span>
                    </button>
                    <ng-template fuiTooltipContent>{{ person.name }}</ng-template>
                </ng-container>
            }
        </div>
        @if (filtered()) {
            <button fuiClickableButton variant="ghost" size="sm" (click)="change.emit(none)">Reset</button>
        }
    `,
})
export class BoardFilters {
    readonly filters = input.required<Filters>();
    readonly change = output<Filters>();
    protected readonly searchRow = "w-full @xl:w-64";
    protected readonly avatar = "size-6";
    protected readonly avatarText = "text-xs";
    protected readonly everyone = PEOPLE;
    protected readonly none = NO_FILTERS;
    protected readonly people = computed(() => [...this.filters().people]);
    protected readonly filtered = computed(() => {
        const filters = this.filters();
        return filters.query !== "" || filters.people.length > 0;
    });

    protected set(patch: Partial<Filters>): void {
        this.change.emit({ ...this.filters(), ...patch });
    }

    protected setPeople(people: unknown): void {
        this.set({ people: people as string[] });
    }
}
