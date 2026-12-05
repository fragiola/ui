"use client";

import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { Switch } from "#/ui/switch";
import type { TextValueProps } from "./text-value";

// A yes-or-no value (a `boolean` field): the registry's Switch, on for
// `true`.
function BooleanValue({
    state,
    control,
    set,
    name,
    className,
}: TextValueProps) {
    return (
        <Switch.Root
            {...control}
            aria-label={name}
            checked={state.value === true}
            disabled={state.disabled}
            onCheckedChange={(checked: boolean) => set(checked)}
            className={cn(query.toggle(), className)}
        >
            <Switch.Thumb />
        </Switch.Root>
    );
}

export { BooleanValue };
