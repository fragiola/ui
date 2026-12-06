import {
    CollapsiblePanel,
    CollapsibleRoot,
    CollapsibleTrigger,
} from "@fragiola/primitives-angular/collapsible";

// The base's adapter in Angular (React's: bases/primitives/lib/base.ts): what
// the registry needs from Fragiola Primitives that is not a component it
// wraps. Angular is served on Fragiola Primitives only (contract v1.10 §7),
// so there is one adapter; the names are React's, in Angular's idiom
// (frameworks-parity.ts): a hook is an injection function, a namespace an
// array of directives.
//
// - DirectionProvider (`[directionProvider]`), injectDirection: the
//   direction the primitives read (RTL).
// - injectProvidedDirection: `undefined`, the primitives read the provider
//   above already.
// - CollapsiblePrimitive: the unstyled Collapsible's directives, for a
//   component's `imports`.
// - POSITIONER_DEFAULTS, ControlValue and controlText: as in React.
//
// React's useRender has no Angular counterpart: a part is a directive on the
// consumer's own element, which is Angular's `render` (frameworks.ts, IDIOMS).

export {
    DirectionProvider,
    injectDirection,
} from "@fragiola/primitives-angular/direction";

/** The unstyled Collapsible: its Root, Trigger and Panel directives. */
export const CollapsiblePrimitive = [
    CollapsibleRoot,
    CollapsibleTrigger,
    CollapsiblePanel,
] as const;

/** Nothing to pass on: every component reads the same DirectionProvider. */
export function injectProvidedDirection(): "rtl" | undefined {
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
