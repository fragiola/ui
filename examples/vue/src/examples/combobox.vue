<script setup lang="ts">
import { field } from "#/components/families/field";
import { Combobox } from "#/components/ui/combobox";
import { Field } from "#/components/ui/field";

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
// Combobox.Label labels Combobox.Trigger only. When Combobox.Input is the
// form control, use Field.Label instead — that is what is done here, so the
// console stays clean.
type Framework = { value: string; label: string };
const frameworks: Framework[] = [
    { value: "react", label: "React" },
    { value: "solid", label: "Solid" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "angular", label: "Angular" },
];

const labelOf = (value: string) =>
    frameworks.find((f) => f.value === value)?.label ?? value;
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-start gap-4">
            <Field.Root class="w-56">
                <Field.Label>Stack</Field.Label>
                <Combobox.Root>
                    <Combobox.InputGroup>
                        <Combobox.Input placeholder="Search…" />
                        <Combobox.Trigger />
                    </Combobox.InputGroup>
                    <Combobox.Content>
                        <Combobox.List>
                            <Combobox.Group>
                                <Combobox.GroupLabel>Frontend</Combobox.GroupLabel>
                                <Combobox.Item value="react">React</Combobox.Item>
                                <Combobox.Item value="vue">Vue</Combobox.Item>
                                <Combobox.Item value="svelte">Svelte</Combobox.Item>
                            </Combobox.Group>
                            <Combobox.Separator />
                            <Combobox.Group>
                                <Combobox.GroupLabel>Backend</Combobox.GroupLabel>
                                <Combobox.Item value="node">Node.js</Combobox.Item>
                                <Combobox.Item value="deno">Deno</Combobox.Item>
                                <Combobox.Item value="bun">Bun</Combobox.Item>
                            </Combobox.Group>
                        </Combobox.List>
                        <Combobox.Empty>No results.</Combobox.Empty>
                    </Combobox.Content>
                </Combobox.Root>
            </Field.Root>

            <!-- Multiple selection with chips. In multiselect, Combobox.Chips
                 IS the input group: it holds the chips (through Combobox.Value)
                 and the input together. The input goes inside Value's slot,
                 after the chips — not in a separate InputGroup. Each chip
                 carries a ChipRemove button. Items use string values
                 (item.value); Value's slot looks up the label from frameworks
                 so chips display the human-readable name. -->
            <Field.Root class="w-72">
                <Field.Label>Frameworks</Field.Label>
                <Combobox.Root multiple :items="frameworks" :default-value="['react']">
                    <Combobox.Chips :class="`${field.row()} flex-row items-center gap-1.5 px-3 py-2`">
                        <Combobox.Value v-slot="{ value: values }: { value: string[] }">
                            <Combobox.Chip v-for="value in values" :key="value">
                                {{ labelOf(value) }}
                                <Combobox.ChipRemove :aria-label="`Remove ${labelOf(value)}`" />
                            </Combobox.Chip>
                            <Combobox.Input placeholder="Search…" />
                        </Combobox.Value>
                        <Combobox.Trigger />
                        <Combobox.Clear />
                    </Combobox.Chips>
                    <Combobox.Content>
                        <Combobox.List v-slot="{ entry: item }: { entry: Framework }">
                            <Combobox.Item :key="item.value" :value="item.value">{{ item.label }}</Combobox.Item>
                        </Combobox.List>
                        <Combobox.Empty>No results.</Combobox.Empty>
                    </Combobox.Content>
                </Combobox.Root>
            </Field.Root>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-start gap-4">
                <Field.Root disabled class="w-48">
                    <Field.Label>Region</Field.Label>
                    <Combobox.Root :items="frameworks">
                        <Combobox.InputGroup>
                            <Combobox.Input placeholder="eu-west-1" />
                            <Combobox.Trigger />
                        </Combobox.InputGroup>
                    </Combobox.Root>
                </Field.Root>

                <Field.Root invalid class="w-48">
                    <Field.Label>Owner</Field.Label>
                    <Combobox.Root :items="frameworks">
                        <Combobox.InputGroup>
                            <Combobox.Input placeholder="Search people…" />
                            <Combobox.Trigger />
                        </Combobox.InputGroup>
                    </Combobox.Root>
                    <Field.Error match>Choose an owner.</Field.Error>
                </Field.Root>
            </div>
        </div>

        <!-- the same combobox, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-start gap-4">
                <Field.Root v-for="palette in SURFACE_RING" :key="palette" :class="`palette-${palette} w-40`">
                    <Combobox.Root :items="frameworks">
                        <Combobox.InputGroup>
                            <Combobox.Input :aria-label="palette" :placeholder="palette" />
                            <Combobox.Trigger />
                        </Combobox.InputGroup>
                        <Combobox.Content>
                            <Combobox.List v-slot="{ entry: item }: { entry: Framework }">
                                <Combobox.Item :key="item.value" :value="item">{{ item.label }}</Combobox.Item>
                            </Combobox.List>
                            <Combobox.Empty>No results.</Combobox.Empty>
                        </Combobox.Content>
                    </Combobox.Root>
                </Field.Root>
            </div>
        </div>
    </div>
</template>
