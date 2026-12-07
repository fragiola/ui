import { Component, signal } from "@angular/core";
import {
    CASCADE_SELECT,
    type CascadeItem,
} from "#/components/ui/cascade-select";
import { FIELD } from "#/components/ui/field";

// A shipping destination chosen level by level: a region, then a country,
// then a city. Hovering or Right (Left in RTL) opens a level, Left goes
// back, and choosing a city closes. The trigger shows the whole path; the
// form submits it joined by "/". Named by its label on every base
// (`aria-labelledby`). Then the disabled state.
const DESTINATIONS: CascadeItem[] = [
    {
        value: "europe",
        label: "Europe",
        children: [
            {
                value: "france",
                label: "France",
                children: [
                    { value: "paris", label: "Paris" },
                    { value: "lyon", label: "Lyon" },
                    { value: "marseille", label: "Marseille" },
                ],
            },
            {
                value: "portugal",
                label: "Portugal",
                children: [
                    { value: "lisbon", label: "Lisbon" },
                    { value: "porto", label: "Porto" },
                ],
            },
        ],
    },
    {
        value: "americas",
        label: "Americas",
        children: [
            {
                value: "brazil",
                label: "Brazil",
                children: [
                    { value: "sao-paulo", label: "São Paulo" },
                    { value: "recife", label: "Recife" },
                ],
            },
            {
                value: "canada",
                label: "Canada",
                children: [
                    { value: "toronto", label: "Toronto" },
                    { value: "montreal", label: "Montréal", disabled: true },
                ],
            },
        ],
    },
    { value: "antarctica", label: "Antarctica", disabled: true },
];

@Component({
    selector: "example-cascade-select",
    imports: [CASCADE_SELECT, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-72">
                <label fuiFieldLabel id="destination-label">Destination</label>
                <div
                    fuiCascadeSelectTemplateSimple
                    [items]="destinations"
                    [(value)]="path"
                    name="destination"
                    placeholder="Choose a city"
                    separator=" / "
                    aria-labelledby="destination-label"
                ></div>
                <p fuiFieldDescription>Submits “{{ (path() ?? []).join("/") || "nothing" }}”.</p>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div
                    fuiCascadeSelectTemplateSimple
                    [items]="destinations"
                    [disabled]="true"
                    placeholder="Choose a city"
                    aria-labelledby="destination-label"
                    class="w-72"
                ></div>
            </div>
        </div>
    `,
})
export default class CascadeSelectExample {
    protected readonly destinations = DESTINATIONS;
    protected readonly path = signal<readonly string[] | undefined>([
        "europe",
        "portugal",
        "lisbon",
    ]);
}
