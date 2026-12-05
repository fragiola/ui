"use client";

import type { JsonValue } from "@fragiola/query-builder-react";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { TagsInput } from "#/ui/tags-input";
import type { TextValueProps } from "./text-value";

// A list of typed values (`in`, `notIn` on text, a number or a date): the
// registry's Tags Input, each value a chip — Enter or a comma adds what is
// typed, Backspace removes the last. Numbers are kept numbers (a text that
// is not one stays text, which the package calls invalid). An invalid rule
// turns it danger by palette inheritance from the rule.
function ListValue({ state, control, set, name, className }: TextValueProps) {
    const values = Array.isArray(state.value) ? state.value : [];
    // the part's attributes on the box; its input is named, not marked
    const {
        disabled: _disabled,
        "aria-invalid": _invalid,
        ...attributes
    } = control;
    return (
        <TagsInput.Template.Simple
            {...attributes}
            aria-label={name}
            disabled={state.disabled}
            value={values.map((value) => String(value))}
            onValueChange={(tags: string[]) =>
                set(
                    tags.map((tag): JsonValue => {
                        if (state.editor !== "number") return tag;
                        const number = Number(tag);
                        return tag.trim() !== "" && Number.isFinite(number)
                            ? number
                            : tag;
                    }),
                )
            }
            className={cn(query.value(), className)}
        />
    );
}

export { ListValue };
