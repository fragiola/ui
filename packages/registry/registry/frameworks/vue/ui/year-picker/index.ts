import { YearPicker as YearPickerPrimitive } from "@fragiola/primitives-vue/year-picker";
import { pickerParts } from "#/ui/date-picker";

// YearPicker — a trigger and a popup holding a year calendar, in Vue (React's:
// ui/year-picker.tsx). Its parts are the DatePicker's (`pickerParts.create`), named
// `year-picker-*`; the Root (`v-model:value`, `v-model:open`) is Fragiola
// Primitives' own. Put a bound year-calendar in the Content.
const parts = pickerParts.create(YearPickerPrimitive, "year-picker");

export const YearPicker = {
    Root: YearPickerPrimitive.Root,
    Trigger: parts.Trigger,
    Content: parts.Content,
};
