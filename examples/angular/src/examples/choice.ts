import { Component } from "@angular/core";
import { CHECKBOX } from "#/components/ui/checkbox";
import { FIELD } from "#/components/ui/field";
import { RADIO, RadioGroup } from "#/components/ui/radio";
import { SWITCH } from "#/components/ui/switch";

// The surface-tier palettes: each is the neutral surface with one chromatic
// ring, which is also the "on" colour of a checkbox, a radio and a switch.
// Literal here because examples are published source (the code panel shows
// this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// Notification settings in the default look: a switch, a radio group and a
// checkbox, each in a Field that gives it its label and description. The
// choices carry no palette class: "on" is the floor's ring, the dark
// neutral. Then the states a form needs, and last the same three controls
// in each surface-ring palette, which changes only the "on" colour and the
// focus ring.
@Component({
    selector: "example-choice",
    imports: [CHECKBOX, FIELD, RADIO, RadioGroup, SWITCH],
    host: { class: "contents" },
    template: `
        <div class="not-prose palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-5">
                <div fuiFieldChoiceRoot>
                    <button fuiSwitchRoot id="email-alerts" defaultChecked>
                        <span fuiSwitchThumb></span>
                    </button>
                    <div class="flex flex-col gap-1">
                        <label fuiFieldLabel for="email-alerts">Email alerts</label>
                        <p fuiFieldDescription>Get an email when someone mentions you.</p>
                    </div>
                </div>

                <div fuiFieldRoot>
                    <label fuiFieldLabel>Digest</label>
                    <div fuiRadioGroup defaultValue="daily">
                        <div fuiFieldChoiceRoot>
                            <button fuiRadioRoot value="daily" id="digest-daily">
                                <span fuiRadioIndicator></span>
                            </button>
                            <label fuiFieldLabel for="digest-daily">Daily</label>
                        </div>
                        <div fuiFieldChoiceRoot>
                            <button fuiRadioRoot value="weekly" id="digest-weekly">
                                <span fuiRadioIndicator></span>
                            </button>
                            <label fuiFieldLabel for="digest-weekly">Weekly</label>
                        </div>
                        <div fuiFieldChoiceRoot>
                            <button fuiRadioRoot value="never" id="digest-never">
                                <span fuiRadioIndicator></span>
                            </button>
                            <label fuiFieldLabel for="digest-never">Never</label>
                        </div>
                    </div>
                </div>

                <div fuiFieldChoiceRoot>
                    <button fuiCheckboxRoot id="product-news">
                        <span fuiCheckboxIndicator></span>
                    </button>
                    <div class="flex flex-col gap-1">
                        <label fuiFieldLabel for="product-news">Product news</label>
                        <p fuiFieldDescription>A short note when we ship something new.</p>
                    </div>
                </div>
            </div>

            <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div fuiFieldChoiceRoot class="w-auto">
                        <button fuiCheckboxRoot id="select-some" indeterminate>
                            <span fuiCheckboxIndicator></span>
                        </button>
                        <label fuiFieldLabel for="select-some">Some selected</label>
                    </div>
                    <div fuiFieldChoiceRoot class="w-auto">
                        <button fuiCheckboxRoot id="locked-check" defaultChecked disabled>
                            <span fuiCheckboxIndicator></span>
                        </button>
                        <label fuiFieldLabel for="locked-check">Disabled</label>
                    </div>
                    <div fuiFieldChoiceRoot class="w-auto">
                        <button fuiSwitchRoot id="locked-switch" disabled>
                            <span fuiSwitchThumb></span>
                        </button>
                        <label fuiFieldLabel for="locked-switch">Disabled</label>
                    </div>
                </div>
            </div>

            <!-- the same controls, only their palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div [class]="'palette-' + palette + ' flex items-center gap-3'">
                            <button fuiCheckboxRoot defaultChecked [attr.aria-label]="'Checkbox, ' + palette">
                                <span fuiCheckboxIndicator></span>
                            </button>
                            <div fuiRadioGroup defaultValue="on" [attr.aria-label]="'Radio, ' + palette">
                                <button fuiRadioRoot value="on" [attr.aria-label]="palette">
                                    <span fuiRadioIndicator></span>
                                </button>
                            </div>
                            <button fuiSwitchRoot defaultChecked [attr.aria-label]="'Switch, ' + palette">
                                <span fuiSwitchThumb></span>
                            </button>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ChoiceExample {
    protected readonly surfaceRing = SURFACE_RING;
}
