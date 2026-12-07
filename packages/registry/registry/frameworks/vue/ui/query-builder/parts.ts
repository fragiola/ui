// The query builder's parts, styled, in Vue (React's: ui/query-builder/
// parts.tsx). The model, the structure's keyboard (one tab stop, the arrows
// between the handles), the focus after an edit, validation, drag and drop
// and the formats come from @fragiola/query-builder-vue; appearance comes
// from the `query` family. Each part wraps the primitive of the same name
// and only adds its member's classes — `node-id`, `as`, the `#render` slot,
// listeners, the generic query types and the rest pass through untouched. A
// class that depends on the part's state is a `data-*` selector or the
// `#render` slot's `state` (React's function `className`; the package's Vue
// form). The drag and drop entry's DropIndicator is one of them.
//
// Two layout pieces the package leaves to the app are parts here too: a
// group's Header (its handle, combinator, NOT and actions on one line) and
// the Actions at the inline end of a header or a rule. The controls are in
// ./controls and ./values.
//
// The package writes no text, and neither do these parts: a group's and a
// handle's accessible names are the consumer's (`aria-label`), and so are
// the combinator's and NOT's words — unless given a default slot, the
// combinator shows its name and NOT shows "Not", upper case by the family.
//
// The model API (createQueryBuilderModel, dragAndDrop, the formats and
// parsers, the composables, the types) is not re-exported: it is imported
// from the package, the single source for it.

export { default as Actions } from "./query-builder-actions.vue";
export { default as Combinator } from "./query-builder-combinator.vue";
export { default as DropIndicator } from "./query-builder-drop-indicator.vue";
export { default as Empty } from "./query-builder-empty.vue";
export { default as Group } from "./query-builder-group.vue";
export { default as Handle } from "./query-builder-handle.vue";
export { default as Header } from "./query-builder-header.vue";
export { default as Not } from "./query-builder-not.vue";
export { default as Root } from "./query-builder-root.vue";
export { default as Rule } from "./query-builder-rule.vue";
export { default as Rules } from "./query-builder-rules.vue";
