<script setup lang="ts">
import { Checkbox } from "#/components/ui/checkbox";
import { Field } from "#/components/ui/field";
import { Radio, RadioGroup } from "#/components/ui/radio";
import { Switch } from "#/components/ui/switch";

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
</script>

<template>
    <div class="not-prose palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-5">
            <Field.ChoiceRoot>
                <Switch.Root id="email-alerts" default-checked>
                    <Switch.Thumb />
                </Switch.Root>
                <div class="flex flex-col gap-1">
                    <Field.Label for="email-alerts">Email alerts</Field.Label>
                    <Field.Description>Get an email when someone mentions you.</Field.Description>
                </div>
            </Field.ChoiceRoot>

            <Field.Root>
                <Field.Label>Digest</Field.Label>
                <RadioGroup default-value="daily">
                    <Field.ChoiceRoot>
                        <Radio.Root id="digest-daily" value="daily">
                            <Radio.Indicator />
                        </Radio.Root>
                        <Field.Label for="digest-daily">Daily</Field.Label>
                    </Field.ChoiceRoot>
                    <Field.ChoiceRoot>
                        <Radio.Root id="digest-weekly" value="weekly">
                            <Radio.Indicator />
                        </Radio.Root>
                        <Field.Label for="digest-weekly">Weekly</Field.Label>
                    </Field.ChoiceRoot>
                    <Field.ChoiceRoot>
                        <Radio.Root id="digest-never" value="never">
                            <Radio.Indicator />
                        </Radio.Root>
                        <Field.Label for="digest-never">Never</Field.Label>
                    </Field.ChoiceRoot>
                </RadioGroup>
            </Field.Root>

            <Field.ChoiceRoot>
                <Checkbox.Root id="product-news">
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <div class="flex flex-col gap-1">
                    <Field.Label for="product-news">Product news</Field.Label>
                    <Field.Description>A short note when we ship something new.</Field.Description>
                </div>
            </Field.ChoiceRoot>
        </div>

        <!-- a captioned row: the caption is a <span>, not a heading -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Field.ChoiceRoot class="w-auto">
                    <Checkbox.Root id="select-some" indeterminate>
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label for="select-some">Some selected</Field.Label>
                </Field.ChoiceRoot>
                <Field.ChoiceRoot class="w-auto">
                    <Checkbox.Root id="locked-check" default-checked disabled>
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label for="locked-check">Disabled</Field.Label>
                </Field.ChoiceRoot>
                <Field.ChoiceRoot class="w-auto">
                    <Switch.Root id="locked-switch" disabled>
                        <Switch.Thumb />
                    </Switch.Root>
                    <Field.Label for="locked-switch">Disabled</Field.Label>
                </Field.ChoiceRoot>
            </div>
        </div>

        <!-- the same controls, only their palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div v-for="palette in SURFACE_RING" :key="palette" :class="`palette-${palette} flex items-center gap-3`">
                    <Checkbox.Root default-checked :aria-label="`Checkbox, ${palette}`">
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <RadioGroup default-value="on" :aria-label="`Radio, ${palette}`">
                        <Radio.Root value="on" :aria-label="palette">
                            <Radio.Indicator />
                        </Radio.Root>
                    </RadioGroup>
                    <Switch.Root default-checked :aria-label="`Switch, ${palette}`">
                        <Switch.Thumb />
                    </Switch.Root>
                </div>
            </div>
        </div>
    </div>
</template>
