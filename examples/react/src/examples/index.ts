import type { ComponentType } from "react";
import {
    EXAMPLES,
    type ExampleMeta,
} from "../../../shared/src/meta/examples.ts";

// The React file of every example (examples/shared/src/meta/examples.ts
// lists them, with what the gallery needs to know): one file per example,
// `<id>.tsx`, next to this list. React renders every example.
//
// `load` stays lazy: every example is its own chunk, fetched only when it is
// shown.
export type Example = ExampleMeta & {
    load: () => Promise<{ default: ComponentType }>;
};

const FILES = import.meta.glob<{ default: ComponentType }>("./*.tsx");

export const examples: Example[] = EXAMPLES.map((meta) => {
    const load = FILES[`./${meta.id}.tsx`];
    if (!load) throw new Error(`examples/react has no ${meta.id}.tsx`);
    return { ...meta, load };
});
