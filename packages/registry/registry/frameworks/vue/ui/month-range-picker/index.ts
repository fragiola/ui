import { MonthRangePicker as MonthRangePickerPrimitive } from "@fragiola/primitives-vue/month-range-picker";
import { pickerParts } from "#/ui/date-picker";

// MonthRangePicker — a trigger and a popup holding a month range calendar, in Vue (React's:
// ui/month-range-picker.tsx). Its parts are the DatePicker's (`pickerParts.create`), named
// `month-range-picker-*`; the Root (`v-model:value`, `v-model:open`) is Fragiola
// Primitives' own. Put a bound month-range-calendar in the Content.
const parts = pickerParts.create(
    MonthRangePickerPrimitive,
    "month-range-picker",
);

export const MonthRangePicker = {
    Root: MonthRangePickerPrimitive.Root,
    Trigger: parts.Trigger,
    Content: parts.Content,
};
