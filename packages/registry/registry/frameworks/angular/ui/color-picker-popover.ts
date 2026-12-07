import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    inject,
    input,
    output,
} from "@angular/core";
import type {
    Color,
    ColorPickerFormat,
    ValueChangeEvent,
} from "@fragiola/primitives-angular/color-picker";
import {
    type Align,
    ColorPickerPopoverPopup,
    ColorPickerPopoverPortal,
    ColorPickerPopoverPositioner,
    ColorPickerPopoverRoot as ColorPickerPopoverRootPrimitive,
    ColorPickerPopoverTrigger as ColorPickerPopoverTriggerPrimitive,
    type Side,
} from "@fragiola/primitives-angular/color-picker-popover";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";
import { COLOR_PICKER_PARTS, ColorPickerRoot } from "#/ui/color-picker";
import { ColorSwatch } from "#/ui/color-swatch";
import type { ColorSwatchPickerEntry } from "#/ui/color-swatch-picker";

// ColorPickerPopover — a ColorPicker's controls in a popup opened from a
// swatch, in Angular (React's: ui/color-picker-popover.tsx,
// spec/color-picker.md, the opt-in popover): the Trigger shows the picker's
// colour and toggles a non-modal dialog below it; on open the focus moves to
// the popup's first control, Escape closes it and returns the focus to the
// trigger, as an outside press does unless it focused something; Tab out of
// it closes it. It lives inside a ColorPicker Root, whose colour the
// controls in the popup bind to.
//
// It adds no family:
//   Root      the popup's open state, no element (inside the picker's Root)
//   Trigger   an outline square Clickable (the control box, `h-control`)
//             holding a ColorSwatch of the picker's colour (or the
//             consumer's content); name it (`aria-label="Brand color"`)
//   Content   Portal, Positioner and Popup in one, around the consumer's
//             `<ng-template>`: the `popup.content` overlay, a column of the
//             controls, below the trigger at its start; name it
//             (`aria-label="Choose color"`). Its controls are created when
//             it opens, as React mounts them.
//
//   <div fuiColorPickerRoot defaultValue="#7c3aed" name="brand">
//     <ng-container fuiColorPickerPopoverRoot>            renders no element
//       <button fuiColorPickerPopoverTrigger aria-label="Brand color"></button>
//       <ng-template fuiColorPickerPopoverContent aria-label="Choose brand color">
//         <div fuiColorAreaTemplateSimple></div>
//       </ng-template>
//     </ng-container>
//   </div>
//
//   <div fuiColorPickerPopoverTemplateSimple aria-label="Accent color" defaultValue="#16a34a"></div>
//
// Template.Simple renders the picker's Root itself: as React's, `class`,
// `id` and the name (`aria-label`, default "Color"; `aria-labelledby`) go to
// the trigger, every other picker input to the Root, so its host is
// `contents` and keeps none of them.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Root — the popup's open state (`[(open)]`). It renders no element. */
@Directive({
    selector: "[fuiColorPickerPopoverRoot]",
    hostDirectives: [
        {
            directive: ColorPickerPopoverRootPrimitive,
            inputs: ["open", "defaultOpen"],
            outputs: ["openChange", "openChangeDetails", "openChangeComplete"],
        },
    ],
})
export class ColorPickerPopoverRoot {}

/** Trigger — the consumer's `<button>`: a swatch of the picker's colour unless given content. */
@Component({
    selector: "[fuiColorPickerPopoverTrigger]",
    imports: [ColorSwatch],
    hostDirectives: [ColorPickerPopoverTriggerPrimitive],
    host: {
        "data-slot": "color-picker-popover-trigger",
        "[class]": "classes()",
    },
    template: `<ng-content><div fuiColorSwatch class="size-full rounded-sm"></div></ng-content>`,
})
export class ColorPickerPopoverTrigger {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            clickable({ variant: "outline", shape: "square" }),
            foundation.disabled(),
            "shrink-0 self-start p-1.5",
            this.userClass(),
        ),
    );
}

/** The portal, positioner and popup around a Content's template. */
@Component({
    selector: "fui-color-picker-popover-frame",
    imports: [
        ColorPickerPopoverPortal,
        ColorPickerPopoverPositioner,
        ColorPickerPopoverPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *colorPickerPopoverPortal><div colorPickerPopoverPositioner class="z-50 outline-none" [side]="content.side()" [align]="content.align()" [sideOffset]="content.sideOffset()" [alignOffset]="content.alignOffset()" [collisionPadding]="content.collisionPadding() ?? defaults.collisionPadding" [anchor]="content.anchor()"><div colorPickerPopoverPopup data-slot="color-picker-popover-content" [class]="content.classes()" [attr.id]="content.id() ?? null" [attr.aria-label]="content.ariaLabel() ?? null" [attr.aria-labelledby]="content.ariaLabelledby() ?? null"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class ColorPickerPopoverFrame {
    protected readonly content = inject(ColorPickerPopoverContent);
    protected readonly defaults = POSITIONER_DEFAULTS;
}

/**
 * Content — the popup, below the trigger at its start, 4px away, around the
 * consumer's `<ng-template>`; its `class` and name go to the popup, the
 * placement to the positioner.
 */
@Directive({ selector: "[fuiColorPickerPopoverContent]" })
export class ColorPickerPopoverContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly id = input<string>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    readonly side = input<Side>();
    readonly align = input<Align>("start");
    readonly sideOffset = input<number>(4);
    readonly alignOffset = input<number>();
    readonly collisionPadding = input<number>();
    readonly anchor = input<Element | null>();
    readonly classes = computed(() =>
        cn(popup.content(), "flex w-64 flex-col gap-3 p-3", this.userClass()),
    );
    protected readonly frame = ColorPickerPopoverFrame;
}

/**
 * Template.Simple — the common popover picker: a swatch trigger and, in the
 * popup, the area, a hue and an alpha slider, the swatch and hex field and
 * `swatches`.
 */
@Component({
    selector: "[fuiColorPickerPopoverTemplateSimple]",
    imports: [
        ColorPickerRoot,
        ColorPickerPopoverRoot,
        ColorPickerPopoverTrigger,
        ColorPickerPopoverContent,
        COLOR_PICKER_PARTS,
    ],
    host: {
        class: "contents",
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    template: `<div fuiColorPickerRoot [value]="value()" [defaultValue]="defaultValue()" [format]="format()" [defaultFormat]="defaultFormat()" [disabled]="disabled()" [name]="name()" (valueChange)="valueChange.emit($event)" (valueChangeDetails)="valueChangeDetails.emit($event)" (valueCommit)="valueCommit.emit($event)" (formatChange)="formatChange.emit($event)" (formatChangeDetails)="formatChangeDetails.emit($event)"><ng-container fuiColorPickerPopoverRoot><button fuiColorPickerPopoverTrigger [attr.id]="id() ?? null" [class]="userClass()" [attr.aria-label]="label()" [attr.aria-labelledby]="ariaLabelledby() ?? null"></button><ng-template fuiColorPickerPopoverContent aria-label="Choose color"><div fuiColorPickerControls [swatches]="swatches()"></div></ng-template></ng-container></div>`,
})
export class ColorPickerPopoverTemplateSimple {
    readonly swatches = input<readonly ColorSwatchPickerEntry[]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly id = input<string>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    readonly value = input<string | Color>();
    readonly defaultValue = input<string | Color>("#000000");
    readonly format = input<ColorPickerFormat>();
    readonly defaultFormat = input<ColorPickerFormat>("hex");
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly name = input<string>();
    readonly valueChange = output<Color>();
    readonly valueChangeDetails = output<ValueChangeEvent<Color>>();
    readonly valueCommit = output<Color>();
    readonly formatChange = output<ColorPickerFormat>();
    readonly formatChangeDetails =
        output<ValueChangeEvent<ColorPickerFormat>>();
    protected readonly label = computed(() =>
        this.ariaLabelledby() === undefined
            ? (this.ariaLabel() ?? "Color")
            : (this.ariaLabel() ?? null),
    );
}

/** ColorPickerPopover's directives and components, for a component's `imports`. */
export const COLOR_PICKER_POPOVER = [
    ColorPickerPopoverRoot,
    ColorPickerPopoverTrigger,
    ColorPickerPopoverContent,
    ColorPickerPopoverTemplateSimple,
] as const;
