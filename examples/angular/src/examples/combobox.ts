import { Component } from "@angular/core";
import { field } from "#/components/families/field";
import { COMBOBOX } from "#/components/ui/combobox";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: each is the neutral surface with one chromatic
// ring. Literal here because examples are published source (the code panel
// shows this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A project's settings in the default look: a filtering combobox with
// grouped options, and a multiple one whose choices become chips. The
// fields carry no palette class; the popup reads the roles of the palette it
// was opened from, through the portal. Then the disabled and invalid
// states, and last the same combobox in each surface-ring palette (focus
// one to see its ring).
//
// fuiComboboxLabel labels the Trigger only. When the Input is the form
// control, use fuiFieldLabel instead — that is what is done here.
const frameworks = [
    { value: "react", label: "React" },
    { value: "solid", label: "Solid" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "angular", label: "Angular" },
];

type Framework = (typeof frameworks)[number];

@Component({
    selector: "example-combobox",
    imports: [COMBOBOX, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-start gap-4">
                <div fuiFieldRoot class="w-56">
                    <label fuiFieldLabel>Stack</label>
                    <ng-container fuiComboboxRoot>
                        <div fuiComboboxInputGroup>
                            <input fuiComboboxInput placeholder="Search…" />
                            <button fuiComboboxTrigger></button>
                        </div>
                        <ng-template fuiComboboxContent>
                            <div fuiComboboxList>
                                <div fuiComboboxGroup>
                                    <div fuiComboboxGroupLabel>Frontend</div>
                                    <div fuiComboboxItem value="react">React</div>
                                    <div fuiComboboxItem value="vue">Vue</div>
                                    <div fuiComboboxItem value="svelte">Svelte</div>
                                </div>
                                <div fuiComboboxSeparator></div>
                                <div fuiComboboxGroup>
                                    <div fuiComboboxGroupLabel>Backend</div>
                                    <div fuiComboboxItem value="node">Node.js</div>
                                    <div fuiComboboxItem value="deno">Deno</div>
                                    <div fuiComboboxItem value="bun">Bun</div>
                                </div>
                            </div>
                            <div fuiComboboxEmpty>No results.</div>
                        </ng-template>
                    </ng-container>
                </div>

                <!-- Multiple selection with chips. In multiselect, the Chips
                part IS the input group: it holds the chips (through the
                Value template) and the input together. The input goes
                inside the Value template, after the chips — not in a
                separate InputGroup. Each chip carries a ChipRemove button.
                Items use string values (item.value); the Value template
                looks up the label from frameworks so chips display the
                human-readable name. -->
                <div fuiFieldRoot class="w-72">
                    <label fuiFieldLabel>Frameworks</label>
                    <ng-container fuiComboboxRoot multiple [items]="frameworks" [defaultValue]="initial">
                        <div fuiComboboxChips [class]="chipsClass">
                            <ng-template fuiComboboxValue let-values>
                                @for (value of asValues(values); track value) {
                                    <div fuiComboboxChip>{{ labelOf(value) }}<button fuiComboboxChipRemove [attr.aria-label]="'Remove ' + labelOf(value)"></button></div>
                                }
                                <input fuiComboboxInput placeholder="Search…" />
                            </ng-template>
                            <button fuiComboboxTrigger></button>
                            <span fuiComboboxClear></span>
                        </div>
                        <ng-template fuiComboboxContent>
                            <div fuiComboboxList #list="fuiComboboxList">
                                @for (item of asFrameworks(list.entries()); track item.value) {
                                    <div fuiComboboxItem [value]="item.value">{{ item.label }}</div>
                                }
                            </div>
                            <div fuiComboboxEmpty>No results.</div>
                        </ng-template>
                    </ng-container>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-4">
                    <div fuiFieldRoot disabled class="w-48">
                        <label fuiFieldLabel>Region</label>
                        <ng-container fuiComboboxRoot [items]="frameworks">
                            <div fuiComboboxInputGroup>
                                <input fuiComboboxInput placeholder="eu-west-1" />
                                <button fuiComboboxTrigger></button>
                            </div>
                        </ng-container>
                    </div>

                    <div fuiFieldRoot invalid class="w-48">
                        <label fuiFieldLabel>Owner</label>
                        <ng-container fuiComboboxRoot [items]="frameworks">
                            <div fuiComboboxInputGroup>
                                <input fuiComboboxInput placeholder="Search people…" />
                                <button fuiComboboxTrigger></button>
                            </div>
                        </ng-container>
                        <span *fuiFieldError="true">Choose an owner.</span>
                    </div>
                </div>
            </div>

            <!-- the same combobox, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-start gap-4">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiFieldRoot [class]="'palette-' + palette + ' w-40'">
                            <ng-container fuiComboboxRoot [items]="frameworks">
                                <div fuiComboboxInputGroup>
                                    <input fuiComboboxInput [attr.aria-label]="palette" [placeholder]="palette" />
                                    <button fuiComboboxTrigger></button>
                                </div>
                                <ng-template fuiComboboxContent>
                                    <div fuiComboboxList #list="fuiComboboxList">
                                        @for (item of asFrameworks(list.entries()); track item.value) {
                                            <div fuiComboboxItem [value]="item">{{ item.label }}</div>
                                        }
                                    </div>
                                    <div fuiComboboxEmpty>No results.</div>
                                </ng-template>
                            </ng-container>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ComboboxExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly frameworks = frameworks;
    protected readonly initial = ["react"];
    protected readonly chipsClass =
        `${field.row()} flex-row items-center gap-1.5 px-3 py-2`;

    protected asFrameworks(entries: readonly unknown[]): Framework[] {
        return entries as Framework[];
    }

    protected asValues(values: unknown): string[] {
        return values as string[];
    }

    protected labelOf(value: string): string {
        return frameworks.find((f) => f.value === value)?.label ?? value;
    }
}
