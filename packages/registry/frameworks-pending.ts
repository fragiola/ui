// The items a framework has not ported yet (frameworks.ts). An item is ported
// when the framework's manifest (registry/frameworks/<framework>/registry.json)
// lists it, and then it leaves this list in the same change. The list only
// shrinks: a new item of the registry is ported to every framework, or joins
// every framework's list here. Epics E4–E7 ported the catalog and Epic #290
// the last of Angular's (on Fragiola Primitives 0.3.2), so every list is empty:
// the frameworks have strict parity (tests/frameworks.test.ts pins it). The
// file stays for the rule above: tests/frameworks.test.ts fails on an item that
// is neither ported nor pending, and on a ported item still listed.
//
// In registry.json's order. Erasable syntax only (Node type stripping).

export const PENDING: Record<string, readonly string[]> = {
    vue: [],
    angular: [],
};
