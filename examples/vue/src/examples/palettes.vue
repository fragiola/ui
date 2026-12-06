<script setup lang="ts">
import { PlusIcon } from "@lucide/vue";
import { computed, ref } from "vue";
import { Badge } from "#/components/atoms/badge";
import { Clickable } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { Text } from "#/components/atoms/text";
import {
    cssValue,
    generatePalette,
    ROLES,
    type Themed,
} from "#/components/lib/colour/palette";
import { Checkbox } from "#/components/ui/checkbox";
import { Field } from "#/components/ui/field";
import { Progress } from "#/components/ui/progress";
import { Slider } from "#/components/ui/slider";
import { Switch } from "#/components/ui/switch";

// One class, and the colour changes. Nothing in a component is a colour
// variant: a component reads six roles from the palette class it carries, so
// re-colouring it is swapping that class — and a new colour is a new palette
// file, never an edit to the component.
//
// Two tiers, one name. A solid thing (the button, the badge, the progress
// bar) carries the chromatic palette, `palette-blue`. A control on the floor
// (the field, the switch, the checkbox) carries its surface twin,
// `palette-surface-blue`: still a neutral box, with the colour only where it
// is "on" or focused. The default is the neutral pair.
//
// A new colour is one more palette, never a variant. Pick a hue and "Add
// palette": the registry's generator (`lib/colour/palette`, the one the
// Create page uses) turns it into both tiers, six roles in both themes, and
// the demo registers them as real CSS classes — `my-palette-1` and its twin
// `my-palette-surface-1`, then `my-palette-2`, … — in a <style> of this
// document, the way an app adds a palette file. It is then one more colour
// to pick, and the card repaints from its classes exactly like a preset.
//
// The picker, the hue and the added palettes are this demo's own state; the
// card below it is what you would copy. Only the strings in `tone` change
// when you pick, and the code beside the card shows exactly that: the card's
// components in the order they render, each with its palette class and
// nothing else (no text, no styling, never the palette's CSS).
const COLOURS = [
    "neutral",
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
] as const;

/** A palette made from a hue: its class and the CSS of both tiers. */
type Added = { name: string; css: string[] };

function tone(colour: string) {
    if (colour === "neutral")
        return { action: "palette-neutral", control: "palette-surface" };
    if (colour.startsWith("my-palette-"))
        return {
            action: colour,
            control: colour.replace("my-palette-", "my-palette-surface-"),
        };
    return {
        action: `palette-${colour}`,
        control: `palette-surface-${colour}`,
    };
}

/** One palette class in both themes, all six roles: [light, dark]. */
function rules(name: string, roles: Themed) {
    return (["light", "dark"] as const).map((theme) => {
        const lines = ROLES.map(
            (role) => `    --palette-${role}: ${cssValue(roles[theme][role])};`,
        );
        return `:root[data-theme="${theme}"] .${name} {\n${lines.join("\n")}\n}`;
    });
}

function makePalette(index: number, hue: number): Added {
    const name = `my-palette-${index}`;
    const surface = `my-palette-surface-${index}`;
    // The solid tier (button, badge, progress) and its surface twin (field,
    // switch, checkbox), as the shipped palettes come in pairs.
    const palette = generatePalette({ name, hue });
    return {
        name,
        css: [
            ...rules(name, palette.solid),
            ...rules(surface, palette.surface),
        ],
    };
}

/** The hue's colour, as the generator makes it: the light theme's base. */
const swatch = (hue: number) =>
    cssValue(generatePalette({ hue }).solid.light.base);

/** The card's components in render order, each with only its palette class. */
function outline(action: string, control: string) {
    const lines = [
        ["Badge", action],
        ["Field.Root", control],
        ["Switch.Root", control],
        ["Checkbox.Root", control],
        ["Progress.Root", action],
        ["Clickable.Button", ""],
        ["Clickable.Button", action],
    ].map(([name, palette]) =>
        palette ? `  <${name} class="${palette}" />` : `  <${name} />`,
    );
    return ["<Card>", ...lines, "</Card>"].join("\n");
}

const colour = ref<string>("neutral");
const hue = ref(160);
const added = ref<Added[]>([]);
const classes = computed(() => tone(colour.value));

function add() {
    const palette = makePalette(added.value.length + 1, hue.value);
    added.value = [...added.value, palette];
    colour.value = palette.name;
}

function setHue(value: number | readonly number[]) {
    hue.value = Array.isArray(value) ? (value[0] ?? 0) : (value as number);
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <!-- The added palettes, registered as CSS — what a palette file is. -->
        <component :is="'style'" data-palettes-added="">{{ added.flatMap((p) => p.css).join("\n") }}</component>

        <div class="flex flex-wrap items-end justify-center gap-4">
            <Slider.Root class="w-full max-w-xs" :min="0" :max="359" :value="hue" @update:value="setHue">
                <div class="flex items-center justify-between">
                    <Slider.Label>Hue</Slider.Label>
                    <span class="flex items-center gap-2 text-sm tabular-nums">
                        <span
                            aria-hidden="true"
                            data-hue-swatch=""
                            class="size-4 rounded-full border border-palette-line"
                            :style="{ background: swatch(hue) }"
                        />
                        {{ hue }}°
                    </span>
                </div>
                <Slider.Control>
                    <Slider.Track>
                        <Slider.Indicator />
                        <Slider.Thumb aria-label="Hue" />
                    </Slider.Track>
                </Slider.Control>
            </Slider.Root>
            <Clickable.Button variant="outline" @click="add">
                <PlusIcon />
                Add palette
            </Clickable.Button>
        </div>

        <div role="radiogroup" aria-label="Colour" class="flex flex-wrap items-center justify-center gap-2">
            <Clickable.Button
                v-for="name in [...COLOURS, ...added.map((p) => p.name)]"
                :key="name"
                role="radio"
                :aria-checked="name === colour"
                :variant="name === colour ? 'outline' : 'ghost'"
                size="sm"
                @click="colour = name"
            >
                <span aria-hidden="true" :class="`${tone(name).action} size-3 rounded-full bg-palette-base`" />
                {{ name }}
            </Clickable.Button>
        </div>

        <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-stretch">
            <!-- The card: what you would copy. -->
            <section data-palette-target="" class="flex flex-col gap-5 rounded-lg border border-palette-line p-5">
                <header class="flex items-start justify-between gap-3">
                    <div class="flex flex-col gap-1">
                        <Text.Heading as="h3" class="text-base">Invite your team</Text.Heading>
                        <Text.Paragraph class="text-palette-accent/85">Members get access to every project.</Text.Paragraph>
                    </div>
                    <Badge variant="solid" :class="classes.action">Pro</Badge>
                </header>

                <Field.Root :class="classes.control">
                    <Field.Label>Email</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input type="email" placeholder="ada@example.com" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>

                <Field.ChoiceRoot>
                    <Switch.Root id="invite-welcome" default-checked :class="classes.control">
                        <Switch.Thumb />
                    </Switch.Root>
                    <Field.Label for="invite-welcome">Send a welcome email</Field.Label>
                </Field.ChoiceRoot>

                <Field.ChoiceRoot>
                    <Checkbox.Root id="invite-admin" :class="classes.control">
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label for="invite-admin">Make admin</Field.Label>
                </Field.ChoiceRoot>

                <div class="flex flex-col gap-2">
                    <div class="flex justify-between text-xs text-palette-accent/85">
                        <span id="invite-seats">Seats</span>
                        <span>3 of 5</span>
                    </div>
                    <Progress.Root :value="60" aria-labelledby="invite-seats" :class="classes.action">
                        <Progress.Track>
                            <Progress.Indicator />
                        </Progress.Track>
                    </Progress.Root>
                </div>

                <footer class="flex justify-end gap-2">
                    <Clickable.Button variant="outline">Cancel</Clickable.Button>
                    <Clickable.Button :class="classes.action">Send invite</Clickable.Button>
                </footer>
            </section>
            <pre
                data-palette-code=""
                class="h-full overflow-x-auto rounded-lg bg-palette-soft p-4 font-mono text-xs leading-relaxed text-palette-accent"
            ><code>{{ outline(classes.action, classes.control) }}</code></pre>
        </div>
    </div>
</template>
