import { defineComponent } from "vue";

// The bridge of the primitives-backed components, in Vue (React's:
// lib/primitives-backed.tsx). React needs it on its Base UI base, where a
// component only Fragiola Primitives has sits beside Base UI's. Vue is served
// on Fragiola Primitives only (contract v1.10 §7): every component reads the
// same DirectionProvider, so PrimitivesDirection renders its content as it is.
// A wrapper that marks a part's state for the foundation (React's
// renderMarked) binds the attribute from the part's state in its own template
// (frameworks.ts, IDIOMS).

/** Gives the primitives-backed component inside it the base's direction: here, the one it reads already. */
export const PrimitivesDirection = defineComponent({
    name: "PrimitivesDirection",
    setup(_, { slots }) {
        return () => slots.default?.();
    },
});
