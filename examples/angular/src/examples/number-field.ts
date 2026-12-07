import { Component } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { NUMBER_FIELD } from "#/components/ui/number-field";

const PERCENT = { style: "percent" } as const;

// An order form in the default look. Seats: a number with its steppers,
// bounded by `min` and `max` (arrows, Page Up/Down, the buttons held to
// repeat). Discount: a percentage formatted for the locale, with a scrub
// area on its label (drag sideways) and the wheel (`allowWheelScrub`). The
// box is the field's: the steppers are its addons, the input only its
// middle. Then the disabled state.
@Component({
    selector: "example-number-field",
    imports: [FIELD, NUMBER_FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <form class="flex max-w-sm flex-col gap-4" (submit)="$event.preventDefault()">
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Seats</label>
                    <div fuiNumberFieldRoot name="seats" [defaultValue]="5" [min]="1" [max]="50">
                        <div fuiNumberFieldGroup>
                            <button fuiNumberFieldDecrement></button>
                            <div fuiFieldBody>
                                <input fuiNumberFieldInput />
                            </div>
                            <button fuiNumberFieldIncrement></button>
                        </div>
                    </div>
                    <p fuiFieldDescription>One per person who signs in, up to 50.</p>
                </div>

                <div fuiFieldRoot>
                    <div
                        fuiNumberFieldRoot
                        name="discount"
                        [defaultValue]="0.15"
                        [min]="0"
                        [max]="1"
                        [step]="0.01"
                        [format]="percent"
                        allowWheelScrub
                    >
                        <span fuiNumberFieldScrubArea>
                            <label fuiFieldLabel>Discount</label>
                            <span fuiNumberFieldScrubAreaCursor></span>
                        </span>
                        <div fuiNumberFieldGroup>
                            <div fuiFieldBody>
                                <input fuiNumberFieldInput />
                            </div>
                            <button fuiNumberFieldDecrement side="inline-end"></button>
                            <button fuiNumberFieldIncrement></button>
                        </div>
                    </div>
                </div>
            </form>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div fuiFieldRoot class="max-w-sm" disabled>
                    <label fuiFieldLabel>Licences</label>
                    <div fuiNumberFieldRoot [defaultValue]="12" disabled>
                        <div fuiNumberFieldGroup>
                            <button fuiNumberFieldDecrement></button>
                            <div fuiFieldBody>
                                <input fuiNumberFieldInput />
                            </div>
                            <button fuiNumberFieldIncrement></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class NumberFieldExample {
    protected readonly percent = PERCENT;
}
