<script setup lang="ts">
import { Input } from "#/components/atoms/fields";
import { Field } from "#/components/ui/field";
import { Fieldset } from "#/components/ui/fieldset";

// A shipping address in the default look: one Fieldset names the group (its
// Legend, at a label's size and weight) and the fields inside are ordinary
// Fields. Then the same group disabled: `disabled` on the Root disables
// every field in it.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-8 bg-palette-base text-palette-contrast">
        <Fieldset.Root class="max-w-sm">
            <Fieldset.Legend>Shipping address</Fieldset.Legend>
            <Field.Root>
                <Field.Label>Street</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input default-value="12 Rue de la Paix" />
                    </Field.Body>
                </Field.Row>
            </Field.Root>
            <div class="flex gap-3">
                <Field.Root>
                    <Field.Label>City</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input default-value="Paris" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
                <Field.Root class="w-32">
                    <Field.Label>Postcode</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input default-value="75002" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
            </div>
        </Fieldset.Root>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <Fieldset.Root class="max-w-sm" disabled>
                <Fieldset.Legend>Billing address</Fieldset.Legend>
                <Field.Root>
                    <Field.Label>Street</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input default-value="Same as shipping" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
            </Fieldset.Root>
        </div>
    </div>
</template>
