import { Component } from "@angular/core";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";
import { FIELDSET } from "#/components/ui/fieldset";

// A shipping address in the default look: one Fieldset names the group (its
// Legend, at a label's size and weight) and the fields inside are ordinary
// Fields. Then the same group disabled: `disabled` on the Root disables
// every field in it.
@Component({
    selector: "example-fieldset",
    imports: [FIELD, FIELDSET, Input],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-8 bg-palette-base text-palette-contrast">
            <fieldset fuiFieldsetRoot class="max-w-sm">
                <div fuiFieldsetLegend>Shipping address</div>
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Street</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput defaultValue="12 Rue de la Paix" />
                        </div>
                    </div>
                </div>
                <div class="flex gap-3">
                    <div fuiFieldRoot>
                        <label fuiFieldLabel>City</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="Paris" />
                            </div>
                        </div>
                    </div>
                    <div fuiFieldRoot class="w-32">
                        <label fuiFieldLabel>Postcode</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="75002" />
                            </div>
                        </div>
                    </div>
                </div>
            </fieldset>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <fieldset fuiFieldsetRoot class="max-w-sm" disabled>
                    <div fuiFieldsetLegend>Billing address</div>
                    <div fuiFieldRoot>
                        <label fuiFieldLabel>Street</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="Same as shipping" />
                            </div>
                        </div>
                    </div>
                </fieldset>
            </div>
        </div>
    `,
})
export default class FieldsetExample {}
