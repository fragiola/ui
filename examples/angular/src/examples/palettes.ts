import { DOCUMENT } from "@angular/common";
import {
    Component,
    computed,
    type ElementRef,
    effect,
    inject,
    signal,
    viewChild,
} from "@angular/core";
import { LucidePlus } from "@lucide/angular";
import { Badge } from "#/components/atoms/badge";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { TEXT } from "#/components/atoms/text";
import {
    cssValue,
    generatePalette,
    ROLES,
    type Themed,
} from "#/components/lib/colour/palette";
import { CHECKBOX } from "#/components/ui/checkbox";
import { FIELD } from "#/components/ui/field";
import { PROGRESS } from "#/components/ui/progress";
import { SLIDER } from "#/components/ui/slider";
import { SWITCH } from "#/components/ui/switch";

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
// Angular keeps a <style> out of a template, so the demo adds that one to
// the page's DOM itself, first in its column as React renders it.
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
function swatch(hue: number) {
    return cssValue(generatePalette({ hue }).solid.light.base);
}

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

@Component({
    selector: "example-palettes",
    imports: [
        Badge,
        CHECKBOX,
        CLICKABLE,
        FIELD,
        Input,
        LucidePlus,
        PROGRESS,
        SLIDER,
        SWITCH,
        TEXT,
    ],
    host: { class: "contents" },
    template: `
        <div #column class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-end justify-center gap-4">
                <div fuiSliderRoot class="w-full max-w-xs" [min]="0" [max]="359" [value]="hue()" (valueChange)="setHue($event)">
                    <div class="flex items-center justify-between">
                        <label fuiSliderLabel>Hue</label>
                        <span class="flex items-center gap-2 text-sm tabular-nums">
                            <span
                                aria-hidden="true"
                                data-hue-swatch=""
                                class="size-4 rounded-full border border-palette-line"
                                [style.background]="swatch(hue())"
                            ></span>
                            {{ hue() }}°
                        </span>
                    </div>
                    <div fuiSliderControl>
                        <div fuiSliderTrack>
                            <div fuiSliderIndicator></div>
                            <div fuiSliderThumb aria-label="Hue"></div>
                        </div>
                    </div>
                </div>
                <button fuiClickableButton variant="outline" (click)="add()">
                    <svg lucidePlus></svg>
                    Add palette
                </button>
            </div>

            <div role="radiogroup" aria-label="Colour" class="flex flex-wrap items-center justify-center gap-2">
                @for (name of names(); track name) {
                    <button
                        fuiClickableButton
                        role="radio"
                        [attr.aria-checked]="name === colour()"
                        [variant]="name === colour() ? 'outline' : 'ghost'"
                        size="sm"
                        (click)="colour.set(name)"
                    >
                        <span aria-hidden="true" [class]="tone(name).action + ' size-3 rounded-full bg-palette-base'"></span>
                        {{ name }}
                    </button>
                }
            </div>

            <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-stretch">
                <!-- The card: what you would copy. -->
                <section data-palette-target="" class="flex flex-col gap-5 rounded-lg border border-palette-line p-5">
                    <header class="flex items-start justify-between gap-3">
                        <div class="flex flex-col gap-1">
                            <h3 fuiTextHeading class="text-base">Invite your team</h3>
                            <p fuiTextParagraph class="text-palette-accent/85">Members get access to every project.</p>
                        </div>
                        <span fuiBadge variant="solid" [class]="classes().action">Pro</span>
                    </header>

                    <div fuiFieldRoot [class]="classes().control">
                        <label fuiFieldLabel>Email</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput type="email" placeholder="ada&#64;example.com" />
                            </div>
                        </div>
                    </div>

                    <div fuiFieldChoiceRoot>
                        <button fuiSwitchRoot id="invite-welcome" defaultChecked [class]="classes().control">
                            <span fuiSwitchThumb></span>
                        </button>
                        <label fuiFieldLabel for="invite-welcome">Send a welcome email</label>
                    </div>

                    <div fuiFieldChoiceRoot>
                        <button fuiCheckboxRoot id="invite-admin" [class]="classes().control">
                            <span fuiCheckboxIndicator></span>
                        </button>
                        <label fuiFieldLabel for="invite-admin">Make admin</label>
                    </div>

                    <div class="flex flex-col gap-2">
                        <div class="flex justify-between text-xs text-palette-accent/85">
                            <span id="invite-seats">Seats</span>
                            <span>3 of 5</span>
                        </div>
                        <div fuiProgressRoot [value]="60" aria-labelledby="invite-seats" [class]="classes().action">
                            <div fuiProgressTrack>
                                <div fuiProgressIndicator></div>
                            </div>
                        </div>
                    </div>

                    <footer class="flex justify-end gap-2">
                        <button fuiClickableButton variant="outline">Cancel</button>
                        <button fuiClickableButton [class]="classes().action">Send invite</button>
                    </footer>
                </section>
                <pre
                    data-palette-code=""
                    class="h-full overflow-x-auto rounded-lg bg-palette-soft p-4 font-mono text-xs leading-relaxed text-palette-accent"
                ><code>{{ outline(classes().action, classes().control) }}</code></pre>
            </div>
        </div>
    `,
})
export default class PalettesExample {
    protected readonly colour = signal<string>("neutral");
    protected readonly hue = signal(160);
    protected readonly added = signal<Added[]>([]);
    protected readonly classes = computed(() => tone(this.colour()));
    protected readonly names = computed(() => [
        ...COLOURS,
        ...this.added().map((p) => p.name),
    ]);
    protected readonly tone = tone;
    protected readonly swatch = swatch;
    protected readonly outline = outline;

    // The added palettes, registered as CSS — what a palette file is.
    readonly #style = inject(DOCUMENT).createElement("style");
    private readonly column =
        viewChild.required<ElementRef<HTMLElement>>("column");

    constructor() {
        this.#style.setAttribute("data-palettes-added", "");
        effect(() => {
            this.#style.textContent = this.added()
                .flatMap((p) => p.css)
                .join("\n");
            const column = this.column().nativeElement;
            if (column.firstChild !== this.#style) column.prepend(this.#style);
        });
    }

    protected add() {
        const palette = makePalette(this.added().length + 1, this.hue());
        this.added.update((added) => [...added, palette]);
        this.colour.set(palette.name);
    }

    protected setHue(value: number | readonly number[]) {
        this.hue.set(
            Array.isArray(value) ? (value[0] ?? 0) : (value as number),
        );
    }
}
