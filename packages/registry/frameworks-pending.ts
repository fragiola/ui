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
        // Blocks that compose a date picker (Epic #280), ported next.
        "dashboard-01",
        "builder-02",
        "project-01",
        "project-02",
        "scheduling-02",
    ],
};
