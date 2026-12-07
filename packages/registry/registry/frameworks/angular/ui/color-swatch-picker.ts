import { Component, computed, Directive, inject, input } from "@angular/core";
import type { Color } from "@fragiola/primitives-angular/color-swatch-picker";
import {
    ColorSwatchPickerItem as ColorSwatchPickerItemPrimitive,
    ColorSwatchPickerRoot as ColorSwatchPickerRootPrimitive,
} from "@fragiola/primitives-angular/color-swatch-picker";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";
import { ColorSwatch } from "#/ui/color-swatch";

// ColorSwatchPicker — one colour of a palette of swatches, in Angular
// (React's: ui/color-swatch-picker.tsx, spec/color-swatch-picker.md): a
// `listbox` whose options take the focus (roving), the arrows moving along a
// row (wrapping) and between the rows the layout wraps into, Space or Enter
// choosing; RTL swaps Left and Right. A focus move never chooses. `name`
// submits the chosen colour as hex. Inside a ColorPicker, a picker without a
// value of its own binds to the picker's colour.
//
// The look is the `color` family's:
//   Root   the list (`swatchPicker`), wrapping into rows; name it
//          (`aria-label`, or a Field's label)
//   Item   one option (`swatchItem`): the chosen one gets `data-checked`
//          from its state (React's renderMarked, a host binding here), so
//          the foundation's `checked` draws the `ring` frame around its
//          swatch. Its content is a ColorSwatch of its `value` unless you
//          give one (name it: `aria-label="Ocean"`)
//
//   <div fuiColorSwatchPickerRoot aria-label="Label color" [(value)]="color" name="label">
//     <div fuiColorSwatchPickerItem value="#2563eb">
//       <div fuiColorSwatch color="#2563eb" aria-label="Ocean"></div>
//     </div>
//   </div>
//
//   <div fuiColorSwatchPickerTemplateSimple aria-label="Accent" [colors]="['#ef4444', …]"></div>
//
// Template.Simple is the Root on the consumer's element (every Root input,
// `class`) with an option per colour of `colors` (a string or a `Color`;
// give `{ value, label }` to name it).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A colour of `colors`: a value, or a value and its name. */
export type ColorSwatchPickerEntry =
    | string
    | Color
    | { value: string | Color; label: string };

const ROOT_INPUTS = ["value", "defaultValue", "disabled", "name"];
const ROOT_OUTPUTS = ["valueChange", "valueChangeDetails"];

/** The list's look, the consumer's `class` merged with it (Root's and Template.Simple's). */
@Directive()
abstract class ColorSwatchPickerRootLook {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(color.swatchPicker(), this.userClass()),
    );
}

/** Root — the list; `[(value)]`, `disabled`, `name`. */
@Directive({
    selector: "[fuiColorSwatchPickerRoot]",
    hostDirectives: [
        {
            directive: ColorSwatchPickerRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-swatch-picker", "[class]": "classes()" },
})
export class ColorSwatchPickerRoot extends ColorSwatchPickerRootLook {}

/** Item — one option, `data-checked` when chosen; a swatch of its `value` unless given content. */
@Component({
    selector: "[fuiColorSwatchPickerItem]",
    imports: [ColorSwatch],
    hostDirectives: [
        {
            directive: ColorSwatchPickerItemPrimitive,
            inputs: ["value", "disabled"],
        },
    ],
    host: {
        "data-slot": "color-swatch-picker-item",
        "[attr.data-checked]": "item.state().selected ? '' : null",
        "[class]": "classes()",
    },
    template: `<ng-content><div fuiColorSwatch [color]="item.value()"></div></ng-content>`,
})
export class ColorSwatchPickerItem {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly item = inject(ColorSwatchPickerItemPrimitive);
    protected readonly classes = computed(() =>
        cn(color.swatchItem(), this.userClass()),
    );
}

/** Template.Simple — one option per colour of `colors`. Name it (`aria-label`). */
@Component({
    selector: "[fuiColorSwatchPickerTemplateSimple]",
    imports: [ColorSwatchPickerItem, ColorSwatch],
    hostDirectives: [
        {
            directive: ColorSwatchPickerRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "color-swatch-picker", "[class]": "classes()" },
    // a palette may repeat a colour; its place is its identity
    template: `@for (entry of entries(); track $index) {<div fuiColorSwatchPickerItem [value]="entry.value"><div fuiColorSwatch [color]="entry.value" [aria-label]="entry.label"></div></div>}`,
})
export class ColorSwatchPickerTemplateSimple extends ColorSwatchPickerRootLook {
    readonly colors = input.required<readonly ColorSwatchPickerEntry[]>();
    protected readonly entries = computed(() =>
        this.colors().map((entry) =>
            typeof entry === "object" && "label" in entry
                ? entry
                : { value: entry, label: undefined },
        ),
    );
}

/** ColorSwatchPicker's directives and components, for a component's `imports`. */
export const COLOR_SWATCH_PICKER = [
    ColorSwatchPickerRoot,
    ColorSwatchPickerItem,
    ColorSwatchPickerTemplateSimple,
] as const;
