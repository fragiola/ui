import { Component } from "@angular/core";
import { AUTOCOMPLETE } from "#/components/ui/autocomplete";
import { FIELD } from "#/components/ui/field";

const CITIES = [
    "Amsterdam",
    "Athens",
    "Barcelona",
    "Berlin",
    "Lisbon",
    "London",
    "Madrid",
    "Paris",
    "Prague",
    "Rome",
    "Vienna",
];

// A trip form in the default look: the destination is free text, and the
// list suggests cities that match what is typed (the arrows move, Enter
// picks, Escape closes). Picking fills the input; nothing is selected, so
// any city may be typed. The box is the field's, the popup the menu's, the
// items menu items. Then the disabled state.
@Component({
    selector: "example-autocomplete",
    imports: [AUTOCOMPLETE, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-sm">
                <label fuiFieldLabel>Destination</label>
                <ng-container fuiAutocompleteRoot [items]="cities">
                    <div fuiAutocompleteInputGroup>
                        <input fuiAutocompleteInput placeholder="City…" />
                        <span fuiAutocompleteClear></span>
                        <button fuiAutocompleteTrigger></button>
                    </div>
                    <ng-template fuiAutocompleteContent>
                        <div fuiAutocompleteEmpty>No city matches.</div>
                        <div fuiAutocompleteList #list="fuiAutocompleteList">
                            @for (city of list.entries(); track city) {
                                <div fuiAutocompleteItem [value]="city">{{ city }}</div>
                            }
                        </div>
                    </ng-template>
                </ng-container>
                <p fuiFieldDescription>Type a city, or pick one.</p>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div fuiFieldRoot class="max-w-sm" [disabled]="true">
                    <label fuiFieldLabel>Return</label>
                    <ng-container fuiAutocompleteRoot [items]="cities" [disabled]="true">
                        <div fuiAutocompleteInputGroup>
                            <input fuiAutocompleteInput placeholder="City…" />
                            <button fuiAutocompleteTrigger></button>
                        </div>
                    </ng-container>
                </div>
            </div>
        </div>
    `,
})
export default class AutocompleteExample {
    protected readonly cities = CITIES;
}
