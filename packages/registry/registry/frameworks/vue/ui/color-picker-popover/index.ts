import { ColorPickerPopover as ColorPickerPopoverPrimitive } from "@fragiola/primitives-vue/color-picker-popover";
import Content from "./color-picker-popover-content.vue";
import TemplateSimple from "./color-picker-popover-template-simple.vue";
import Trigger from "./color-picker-popover-trigger.vue";

// ColorPickerPopover — a ColorPicker's controls in a popup opened from a
// swatch, in Vue (React's: ui/color-picker-popover.tsx, spec/color-picker.md):
// the Trigger shows the picker's colour and toggles a non-modal dialog below
// it; Escape closes it and returns the focus to the trigger. It lives inside
// a ColorPicker.Root, whose colour the controls in the popup bind to. It
// adds no family; Root is the primitive's (the popup's open state, no
// element).

export const ColorPickerPopover = {
    Root: ColorPickerPopoverPrimitive.Root,
    Trigger,
    Content,
    Template: { Simple: TemplateSimple },
};
