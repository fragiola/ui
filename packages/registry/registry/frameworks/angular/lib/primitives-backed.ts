// The bridge of the primitives-backed components, in Angular (React's:
// lib/primitives-backed.tsx). React needs it on its Base UI base, where a
// component only Fragiola Primitives has sits beside Base UI's: it passes the
// base's direction on (PrimitivesDirection) and maps a part's state onto the
// foundation's attribute through the consumer's `render` (renderMarked).
//
// Angular is served on Fragiola Primitives only (contract v1.10 §7), so
// neither has work to do: every directive reads the same DirectionProvider,
// and a wrapper binds the foundation's attribute from the primitive's state
// on its own host (`"[attr.data-checked]": "…"`), the consumer's element
// being the part already (frameworks.ts, IDIOMS). The item stays, empty, so
// the items that depend on it are the same in every framework.
export {};
