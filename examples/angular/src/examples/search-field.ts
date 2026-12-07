import { Component, computed, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { SEARCH_FIELD } from "#/components/ui/search-field";

const MEMBERS = [
    "Ada Lovelace",
    "Alan Turing",
    "Grace Hopper",
    "Linus Torvalds",
];

// A team list's search in the default look: typing filters the list,
// Escape or the clear button empties it (the button hides while the field
// is empty, and its name is the example's), and Enter submits the query.
// The control is only its middle: the SearchField root sits in the field's
// row. Then the disabled state.
@Component({
    selector: "example-search-field",
    imports: [FIELD, SEARCH_FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm flex-col gap-3">
                <div fuiFieldRow>
                    <div fuiSearchFieldRoot [(value)]="query" (valueSubmit)="submitted.set($event)">
                        <span fuiSearchFieldIcon></span>
                        <input fuiSearchFieldInput aria-label="Search members" placeholder="Search members…" />
                        <button fuiSearchFieldClearButton aria-label="Clear search"></button>
                    </div>
                </div>
                <ul class="flex flex-col gap-1 text-sm">
                    @for (member of shown(); track member) {
                        <li>{{ member }}</li>
                    }
                    @if (shown().length === 0) {
                        <li class="text-palette-accent/85">No member matches.</li>
                    }
                </ul>
                @if (submitted() !== null) {
                    <p class="text-sm text-palette-accent/85">Searched for “{{ submitted() }}”.</p>
                }
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div fuiFieldRow class="max-w-sm opacity-50">
                    <div fuiSearchFieldRoot defaultValue="archived" disabled>
                        <span fuiSearchFieldIcon></span>
                        <input fuiSearchFieldInput aria-label="Search, disabled" />
                        <button fuiSearchFieldClearButton aria-label="Clear search"></button>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class SearchFieldExample {
    protected readonly query = signal("");
    protected readonly submitted = signal<string | null>(null);
    protected readonly shown = computed(() =>
        MEMBERS.filter((member) =>
            member.toLowerCase().includes(this.query().toLowerCase()),
        ),
    );
}
