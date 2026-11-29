"use client";

import { Clickable } from "#/atoms/clickable";
import { PROVIDERS } from "#/blocks/authentication-02/data";
import { Separator } from "#/ui/separator";

// The other ways in, under a rule that says so: one outline button per
// provider, stacked on a phone and side by side from `sm`.
export function ProviderButtons({
    onSelect,
}: {
    onSelect: (label: string) => void;
}) {
    return (
        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <Separator />
                <span className="text-xs text-palette-accent/85">
                    Or continue with
                </span>
                <Separator />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
                {PROVIDERS.map(({ id, label, icon: Icon }) => (
                    <Clickable.Button
                        key={id}
                        type="button"
                        variant="outline"
                        onClick={() => onSelect(label)}
                    >
                        <Icon aria-hidden />
                        {label}
                    </Clickable.Button>
                ))}
            </div>
        </div>
    );
}
