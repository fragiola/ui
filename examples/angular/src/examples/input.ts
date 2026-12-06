import { Component } from "@angular/core";
import { LucideSearch } from "@lucide/angular";
import { Input, TEMPLATE } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: each is the neutral surface with one chromatic
// ring, so an input wearing one reads neutral and shows its colour only on
// focus. Literal here because examples are published source (the code panel
// shows this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// The "one input" claim, in a store's settings: the same input with an inset
// icon, with an addon on either side, and as the Simple template
// (fuiTemplateSimple). The field row carries the box (stroke, height, focus
// ring); the input carries none of it, and no field carries a palette class.
// Then the disabled and invalid states, and last the same input in each
// surface-ring palette (focus one to see its ring).
@Component({
    selector: "example-input",
    imports: [FIELD, Input, LucideSearch, TEMPLATE],
    template: `
        <div class="not-prose palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm flex-col gap-4">
                <div fuiFieldRoot>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <div fuiFieldInset><svg lucideSearch class="size-4"></svg></div>
                            <input fuiInput aria-label="Search products" placeholder="Search products…" />
                        </div>
                    </div>
                </div>

                <div
                    fuiTemplateSimple
                    label="Store address"
                    description="Customers reach your store here."
                    placeholder="my-store"
                    [addon]="{ inline: { start: 'https://' } }"
                    required
                ></div>

                <div fuiFieldRoot>
                    <label fuiFieldLabel>Price</label>
                    <div fuiFieldRow>
                        <div fuiFieldAddon side="inline-start">$</div>
                        <div fuiFieldBody>
                            <input fuiInput inputmode="decimal" placeholder="0.00" />
                        </div>
                        <div fuiFieldAddon side="inline-end">USD</div>
                    </div>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-4">
                    <div fuiFieldRoot disabled class="w-56">
                        <label fuiFieldLabel>Store ID</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="st_51x9a" />
                            </div>
                        </div>
                    </div>

                    <div fuiFieldRoot invalid class="w-56">
                        <label fuiFieldLabel>Support email</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="help&#64;store" />
                            </div>
                        </div>
                        <span *fuiFieldError="true">Enter a valid email address.</span>
                    </div>
                </div>
            </div>

            <!-- the same input, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-start gap-4">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiFieldRoot [class]="'palette-' + palette + ' w-40'">
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    <input fuiInput [attr.aria-label]="palette" [placeholder]="palette" />
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class InputExample {
    protected readonly surfaceRing = SURFACE_RING;
}
