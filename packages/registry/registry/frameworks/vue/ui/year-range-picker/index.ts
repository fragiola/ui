import { YearRangePicker as YearRangePickerPrimitive } from "@fragiola/primitives-vue/year-range-picker";
import { pickerParts } from "#/ui/date-picker";

// YearRangePicker — a trigger and a popup holding a year range calendar, in Vue (React's:
// ui/year-range-picker.tsx). Its parts are the DatePicker's (`pickerParts.create`), named
// `year-range-picker-*`; the Root (`v-model:value`, `v-model:open`) is Fragiola
// Primitives' own. Put a bound year-range-calendar in the Content.
const parts = pickerParts.create(YearRangePickerPrimitive, "year-range-picker");

export const YearRangePicker = {
    Root: YearRangePickerPrimitive.Root,
    Trigger: parts.Trigger,
    Content: parts.Content,
};
