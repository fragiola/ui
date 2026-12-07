// The items a framework has not ported yet (frameworks.ts). An item is ported
// when the framework's manifest (registry/frameworks/<framework>/registry.json)
// lists it, and then it leaves this list in the same change. The list only
// shrinks: a new item of the registry is ported to every framework, or joins
// every framework's list here. It is empty once the catalog is ported (by
// Epics E4–E7 of the port to Vue and Angular); tests/frameworks.test.ts fails on an
// item that is neither ported nor pending, and on a ported item still listed.
//
// In registry.json's order. Erasable syntax only (Node type stripping).

export const PENDING: Record<string, readonly string[]> = {
    vue: [
        "builder-01",
        "builder-02",
        "builder-03",
        "builder-04",
        "data-03",
        "data-04",
        "project-01",
        "project-02",
        "scheduling-02",
    ],
    angular: [
        "date-picker",
        "date-picker-input",
        "date-range-picker",
        "date-range-picker-input",
        "month-picker",
        "month-range-picker",
        "year-picker",
        "year-range-picker",
        "color-picker-popover",
        "dockable",
        "splitter",
        "tree",
        "grid-layout",
        "data-grid",
        "dnd",
        "query-builder",
        "pivot-table",
        "flow",
        "event-calendar",
        "gantt",
        "authentication-01",
        "authentication-02",
        "authentication-03",
        "authentication-04",
        "authentication-05",
        "application-shell-01",
        "application-shell-02",
        "application-shell-03",
        "application-shell-04",
        "dashboard-01",
        "dashboard-02",
        "builder-01",
        "builder-02",
        "builder-03",
        "builder-04",
        "data-01",
        "data-02",
        "data-03",
        "data-04",
        "project-01",
        "project-02",
        "communication-01",
        "communication-02",
        "settings-01",
        "settings-02",
        "onboarding-01",
        "scheduling-01",
        "scheduling-02",
    ],
};
