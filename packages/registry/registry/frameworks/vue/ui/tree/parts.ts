import { Tree as TreePrimitive } from "@fragiola/tree-vue";
import { VirtualItems as VirtualItemsPrimitive } from "@fragiola/tree-vue/virtualization";

// The tree's parts, styled, in Vue (React's: ui/tree/parts.tsx). Expansion,
// selection, focus, the APG keyboard and type-ahead, drag and drop, checks,
// rename, async loading and virtualization come from @fragiola/tree-vue;
// appearance comes from the `tree` family. Each part that wraps a primitive
// of the package keeps its name and only adds its member's classes: `as`,
// the `#render` slot, listeners and the rest fall through, and a part that
// takes an item is typed by the registry through it. `Items` and
// `VirtualItems` render no element of their own, so they are the package's,
// unchanged (their default slot gets `{ item }`, React's children function).
//
// What the package leaves to the app is a part here too, built on the
// registry: the Label, the Checkbox (on Checkbox), Rename (on Field +
// Input), the Loading and LoadError rows with their Retry (on Clickable),
// and Empty. The package writes no text: these parts' English defaults
// ("Loading…", "Could not load.", "Retry", "No items") are content, replaced
// by the default slot.
//
// React's function `className` has no Vue form in the package: style state
// with its `data-*` attributes, or read `state` in the `#render` slot. The
// model API (createTreeModel, the features, commands, types, composables)
// is imported from the package, never re-exported.

// The root items and, with virtualization, the rows in view: no element.
const Items = TreePrimitive.Items;
const VirtualItems = VirtualItemsPrimitive;

export { default as Checkbox } from "./tree-checkbox.vue";
export { default as DropIndicator } from "./tree-drop-indicator.vue";
export { default as Empty } from "./tree-empty.vue";
export { default as Group } from "./tree-group.vue";
export { default as Item } from "./tree-item.vue";
export { default as ItemContent } from "./tree-item-content.vue";
export { default as Label } from "./tree-label.vue";
export { default as LiveRegion } from "./tree-live-region.vue";
export { default as LoadError } from "./tree-load-error.vue";
export { default as Loading } from "./tree-loading.vue";
export { default as Rename } from "./tree-rename.vue";
export { default as Retry } from "./tree-retry.vue";
export { default as Root } from "./tree-root.vue";
export { default as Toggle } from "./tree-toggle.vue";
export { Items, VirtualItems };
