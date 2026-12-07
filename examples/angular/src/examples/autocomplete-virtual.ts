import { Component } from "@angular/core";
import { AUTOCOMPLETE_VIRTUAL } from "#/components/ui/autocomplete-virtual";
import { FIELD } from "#/components/ui/field";

// A search box suggesting from 10,000 tags that renders only the matches in
// view: picking one fills the input, the text stays the value. It is
// Autocomplete's twin — the same box, popup and rows — and is Fragiola
// Primitives' Autocomplete on every base, so its input is named by its
// label (`aria-labelledby`).
const TAGS = Array.from(
    { length: 10_000 },
    (_, i) =>
        `${["design", "frontend", "backend", "infra", "docs", "research"][i % 6]}-${i + 1}`,
);

@Component({
    selector: "example-autocomplete-virtual",
    imports: [AUTOCOMPLETE_VIRTUAL, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-64">
                <label fuiFieldLabel id="tag-label">Tag</label>
                <ng-container fuiAutocompleteVirtualRoot [items]="tags">
                    <div fuiAutocompleteVirtualInputGroup>
                        <input
                            fuiAutocompleteVirtualInput
                            aria-labelledby="tag-label"
                            placeholder="Search 10,000 tags…"
                        />
                        <span fuiAutocompleteVirtualClear></span>
                        <button fuiAutocompleteVirtualTrigger></button>
                    </div>
                    <ng-template fuiAutocompleteVirtualContent [class]="'max-h-80'">
                        <div fuiAutocompleteVirtualEmpty>No tag found.</div>
                        <div fuiAutocompleteVirtualList #list="fuiAutocompleteVirtualList">
                            @for (row of list.rows(); track row.index) {
                                <div fuiAutocompleteVirtualItem [row]="row" [value]="row.item">{{ row.item }}</div>
                            }
                        </div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class AutocompleteVirtualExample {
    protected readonly tags = TAGS;
}
