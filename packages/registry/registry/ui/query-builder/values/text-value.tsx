"use client";

import type { JsonValue, RuleValueState } from "@fragiola/query-builder-react";
import { Input } from "#/atoms/fields";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Field } from "#/ui/field";

// A typed value — text, a number or a date — in the registry's Input inside
// a Field frame (rule 3: the frame is the box, `data-invalid` turns it
// danger). One value, or two bounds (between) with "and" between them.
// A number is kept a number (an empty field is `null`, which the package
// calls invalid), a date an ISO day (`2026-12-05`), as `<input type="date">`
// gives it.

type TextValueProps = {
    state: RuleValueState;
    /** The part hook's props: its attributes, `disabled`, `aria-invalid`. */
    control: Record<string, unknown>;
    set: (value: JsonValue) => void;
    /** "Value" unless given; the bounds are "<name> from" and "<name> to". */
    name: string;
    className: string | undefined;
};

const INPUT_TYPE = { text: "text", number: "number", date: "date" } as const;

/** What an input's text is as the field's value. */
function parsedValue(
    editor: RuleValueState["editor"],
    text: string,
): JsonValue {
    if (editor !== "number") return text;
    if (text.trim() === "") return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : text;
}

const textOf = (value: JsonValue | undefined) =>
    value === null || value === undefined ? "" : String(value);

function Bound({
    state,
    control,
    value,
    onChange,
    name,
    className,
}: Omit<TextValueProps, "set"> & {
    value: JsonValue | undefined;
    onChange: (value: JsonValue) => void;
}) {
    return (
        <Field.Root
            invalid={state.invalid}
            disabled={state.disabled}
            className={className}
        >
            <Field.Row>
                <Input
                    {...control}
                    type={
                        INPUT_TYPE[state.editor as keyof typeof INPUT_TYPE] ??
                        "text"
                    }
                    aria-label={name}
                    value={textOf(value)}
                    onValueChange={(text: string) =>
                        onChange(parsedValue(state.editor, text))
                    }
                />
            </Field.Row>
        </Field.Root>
    );
}

function TextValue(props: TextValueProps) {
    const { state, set, name, className } = props;
    if (state.arity !== 2) {
        return (
            <Bound
                {...props}
                value={state.value}
                onChange={set}
                className={cn(query.value(), className)}
            />
        );
    }
    const [from, to] = Array.isArray(state.value) ? state.value : [];
    return (
        <div className={cn(query.between(), className)}>
            <Bound
                {...props}
                name={`${name} from`}
                value={from}
                onChange={(next) => set([next, to ?? null])}
                className={query.value()}
            />
            <span className={query.betweenText()}>and</span>
            <Bound
                {...props}
                name={`${name} to`}
                value={to}
                onChange={(next) => set([from ?? null, next])}
                className={query.value()}
            />
        </div>
    );
}

export { TextValue, type TextValueProps };
