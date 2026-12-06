import { MonthPicker as MonthPickerPrimitive } from "@fragiola/primitives-vue/month-picker";
import { pickerParts } from "#/ui/date-picker";

// MonthPicker — a trigger and a popup holding a month calendar, in Vue (React's:
// ui/month-picker.tsx). Its parts are the DatePicker's (`pickerParts.create`), named
// `month-picker-*`; the Root (`v-model:value`, `v-model:open`) is Fragiola
// Primitives' own. Put a bound month-calendar in the Content.
const parts = pickerParts.create(MonthPickerPrimitive, "month-picker");

export const MonthPicker = {
    Root: MonthPickerPrimitive.Root,
    Trigger: parts.Trigger,
    Content: parts.Content,
};
