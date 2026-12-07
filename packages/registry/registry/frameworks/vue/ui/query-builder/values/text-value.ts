import type { JsonValue, RuleValueState } from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";

// A typed value — text, a number or a date — in the registry's Input inside
// a Field frame, in Vue (React's: ui/query-builder/values/text-value.tsx).
// One value, or two bounds (between) with "and" between them.

/** What every value piece takes (`QueryBuilder.Value` gives it). */
type TextValueProps = {
    state: RuleValueState;
    /** The part hook's props: its attributes, `disabled`, `aria-invalid`. */
    control: Record<string, unknown>;
    set: (value: JsonValue) => void;
    /** "Value" unless given; the bounds are "<name> from" and "<name> to". */
    name: string;
    class?: HTMLAttributes["class"];
};

export { default as TextValue } from "./query-builder-text-value.vue";
export type { TextValueProps };
