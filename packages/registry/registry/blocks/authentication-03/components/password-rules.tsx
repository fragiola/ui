import { CircleCheckIcon, CircleIcon } from "lucide-react";
import { PASSWORD_RULES } from "#/blocks/authentication-03/data";
import { cn } from "#/lib/cn";

// The password's rules, checked as it is typed: a met rule turns to the
// content colour with a green check, an unmet one stays secondary text
// with an empty circle. The list describes the input (its `id` is the
// input's `aria-describedby`), and each rule says in words whether it is
// met, so a screen reader hears what the eye sees.
export function PasswordRules({
    id,
    password,
}: {
    id: string;
    password: string;
}) {
    return (
        <ul
            id={id}
            aria-label="Password rules"
            className="flex flex-col gap-1.5"
        >
            {PASSWORD_RULES.map((rule) => {
                const met = rule.test(password);
                return (
                    <li
                        key={rule.id}
                        className={cn(
                            "flex items-center gap-2 text-sm",
                            met
                                ? "text-palette-contrast"
                                : "text-palette-accent/85",
                        )}
                    >
                        {met ? (
                            <CircleCheckIcon
                                aria-hidden
                                className="palette-green size-icon shrink-0 text-palette-accent"
                            />
                        ) : (
                            <CircleIcon
                                aria-hidden
                                className="size-icon shrink-0"
                            />
                        )}
                        <span>
                            {rule.label}
                            <span className="sr-only">
                                {met ? " (met)" : " (not met yet)"}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}
