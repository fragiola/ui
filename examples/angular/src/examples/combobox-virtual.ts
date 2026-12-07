import { Component } from "@angular/core";
import { COMBOBOX_VIRTUAL } from "#/components/ui/combobox-virtual";
import { FIELD } from "#/components/ui/field";

// A combobox over 10,000 cities that renders only the matches in view:
// typing filters all of them, the arrows wrap through the input, and the
// chosen city stays reachable. It is Combobox's twin — the same input box,
// popup and options — and is Fragiola Primitives' Combobox, so its input is
// named by its label (`aria-labelledby`).
const CITIES = Array.from(
    { length: 10_000 },
    (_, i) =>
        `${["North", "South", "East", "West", "New"][i % 5]} ${["Haven", "Bridge", "Field", "Port", "Ridge", "Falls"][i % 6]} ${Math.floor(i / 30) + 1}`,
);

@Component({
    selector: "example-combobox-virtual",
    imports: [COMBOBOX_VIRTUAL, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-64">
                <label fuiFieldLabel id="city-label">City</label>
                <ng-container fuiComboboxVirtualRoot [items]="cities">
                    <div fuiComboboxVirtualInputGroup>
                        <input fuiComboboxVirtualInput aria-labelledby="city-label" placeholder="Search 10,000 cities…" />
                        <span fuiComboboxVirtualClear></span>
                        <button fuiComboboxVirtualTrigger></button>
                    </div>
                    <!-- a template's static class never reaches its directive's input: bind it -->
                    <ng-template fuiComboboxVirtualContent [class]="'max-h-80'">
                        <div fuiComboboxVirtualEmpty>No city found.</div>
                        <div fuiComboboxVirtualList #list="fuiComboboxVirtualList">
                            @for (row of list.rows(); track row.index) {
                                <div fuiComboboxVirtualItem [row]="row" [value]="row.item">{{ row.item }}</div>
                            }
                        </div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class ComboboxVirtualExample {
    protected readonly cities = CITIES;
}
