// The layout pieces the package leaves to the app, each a plain element
// wearing its `pivot` member, in Vue (React's: layout.tsx):
//
//   Frame        the table's scroll frame (`sheet`'s): put the Table in it.
//                With virtualization() it is the element that scrolls: give
//                it a height, and the feature its `scrollElement`.
//   Zone         an area with its label above it.
//   AreaLabel    an area's label (give it an `id`, the Area
//                `aria-labelledby` it).
//   AreaEmpty    what an empty area says, inside it.
//   FieldLabel   a field's or a value's label, truncated, inside its chip.
//   HeaderLabel  a header cell's content: its Toggle and its label, on one
//                line.

export { default as AreaEmpty } from "./pivot-table-area-empty.vue";
export { default as AreaLabel } from "./pivot-table-area-label.vue";
export { default as FieldLabel } from "./pivot-table-field-label.vue";
export { default as Frame } from "./pivot-table-frame.vue";
export { default as HeaderLabel } from "./pivot-table-header-label.vue";
export { default as Zone } from "./pivot-table-zone.vue";
