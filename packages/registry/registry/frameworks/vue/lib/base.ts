// The base's adapter in Vue (React's: bases/primitives/lib/base.ts): what the
// registry needs from Fragiola Primitives that is not a component it wraps.
// Vue is served on Fragiola Primitives only (contract v1.10 §7), so there is
// one adapter, and the names match React's so a part reads the same in both.
//
// - DirectionProvider, useDirection: the direction the primitives read (RTL).
// - renderPart: Vue's `render` (in place of React's useRender), for a part
//   that takes `as` and the `#render` slot without wrapping a primitive.
// - useProvidedDirection: `undefined`, the primitives read the provider above.
// - CollapsiblePrimitive: the unstyled Collapsible, for compositions.
// - POSITIONER_DEFAULTS, ControlValue and controlText: as in React.

export { Collapsible as CollapsiblePrimitive } from "@fragiola/primitives-vue/collapsible";
export {
    DirectionProvider,
    useDirection,
} from "@fragiola/primitives-vue/direction";
export {
    type AsProp,
    asProp,
    type RenderSlotProps,
    renderPart,
} from "@fragiola/primitives-vue/render";

/** Nothing to pass on: every component reads the same DirectionProvider. */
export function useProvidedDirection(): "rtl" | undefined {
    return undefined;
}

export type ControlValue = string | number | readonly string[];

/** Fragiola Primitives' field control takes text: a number or a list becomes its string. */
export function controlText(
    value: ControlValue | undefined,
): string | undefined {
    if (value === undefined) return undefined;
    return typeof value === "string" ? value : String(value);
}

// Base UI's collision padding (5px; Fragiola Primitives' default is 8), so a
// popup flips and shifts where it does in React on either base.
export const POSITIONER_DEFAULTS: { collisionPadding?: number } = {
    collisionPadding: 5,
};
