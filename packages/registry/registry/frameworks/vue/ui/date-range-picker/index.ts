import { DateRangePicker as DateRangePickerPrimitive } from "@fragiola/primitives-vue/date-range-picker";
import { pickerParts } from "#/ui/date-picker";

// DateRangePicker — a trigger and a popup holding a range calendar, in Vue (React's:
// ui/date-range-picker.tsx). Its parts are the DatePicker's (`pickerParts.create`), named
// `date-range-picker-*`; the Root (`v-model:value`, `v-model:open`) is Fragiola
// Primitives' own. Put a bound range-calendar in the Content.
const parts = pickerParts.create(DateRangePickerPrimitive, "date-range-picker");

export const DateRangePicker = {
    Root: DateRangePickerPrimitive.Root,
    Trigger: parts.Trigger,
    Content: parts.Content,
};
