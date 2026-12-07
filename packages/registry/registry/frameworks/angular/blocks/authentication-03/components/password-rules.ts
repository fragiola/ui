import { Component, computed, input } from "@angular/core";
import { LucideCircle, LucideCircleCheck } from "@lucide/angular";
import { PASSWORD_RULES } from "#/blocks/authentication-03/data";

// The password's rules, checked as it is typed: a met rule turns to the
// content colour with a green check, an unmet one stays secondary text
// with an empty circle. The list describes the input (its `id`, set on the
// consumer's `<ul fuiPasswordRules>`, is the input's `aria-describedby`),
// and each rule says in words whether it is met, so a screen reader hears
// what the eye sees.
@Component({
    selector: "[fuiPasswordRules]",
    imports: [LucideCircle, LucideCircleCheck],
    host: {
        "aria-label": "Password rules",
        class: "flex flex-col gap-1.5",
    },
    template: `
        @for (rule of rules(); track rule.id) {
            <li [class]="rule.met ? met : unmet">
                @if (rule.met) {
                    <svg lucideCircleCheck aria-hidden="true" [class]="metIcon"></svg>
                } @else {
                    <svg lucideCircle aria-hidden="true" [class]="unmetIcon"></svg>
                }
                <span>{{ rule.label }}<span [class]="hidden">{{ rule.met ? " (met)" : " (not met yet)" }}</span></span>
            </li>
        }
    `,
})
export class PasswordRules {
    readonly password = input.required<string>();
    protected readonly rules = computed(() =>
        PASSWORD_RULES.map((rule) => ({
            id: rule.id,
            label: rule.label,
            met: rule.test(this.password()),
        })),
    );
    protected readonly met =
        "flex items-center gap-2 text-sm text-palette-contrast";
    protected readonly unmet =
        "flex items-center gap-2 text-sm text-palette-accent/85";
    protected readonly metIcon =
        "palette-green size-icon shrink-0 text-palette-accent";
    protected readonly unmetIcon = "size-icon shrink-0";
    protected readonly hidden = "sr-only";
}
