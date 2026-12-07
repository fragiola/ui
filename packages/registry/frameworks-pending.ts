// The items a framework has not ported yet (frameworks.ts). An item is ported
// when the framework's manifest (registry/frameworks/<framework>/registry.json)
// lists it, and then it leaves this list in the same change. The list only
// shrinks: a new item of the registry is ported to every framework, or joins
// every framework's list here. Epics E4–E7 ported the catalog; what Angular
// still lists waits on a Fragiola Primitives release, never on a port
// (tests/frameworks.test.ts pins the list): tests/frameworks.test.ts fails on
// an item that is neither ported nor pending, and on a ported item still listed.
//
// In registry.json's order. Erasable syntax only (Node type stripping).

export const PENDING: Record<string, readonly string[]> = {
    vue: [],
    angular: [
        // `@fragiola/primitives-angular` 0.3.1's DatePickerTrigger and
        // ColorPickerPopoverTrigger replace the consumer's id with a generated
        // one (React keeps it). Fixed by fragiola/primitives#157, not released
        // yet: ported at d69d540 (Epic #274), restored with the pin's bump.
        "date-picker",
        "date-picker-input",
        "date-range-picker",
        "date-range-picker-input",
        "month-picker",
        "month-range-picker",
        "year-picker",
        "year-range-picker",
        "color-picker-popover",
        // Blocks that compose a date picker above (Epic #280): ported with it.
        "dashboard-01", // date-range-picker, date-picker
        "builder-02", // date-picker
        "project-01", // date-picker, date-range-picker
        "project-02", // date-picker
        "scheduling-02", // date-range-picker, date-picker
    ],
};
