import { Component, computed, input } from "@angular/core";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { SWITCH } from "#/ui/switch";
import type { TextValueProps } from "./text-value";

// A yes-or-no value (a `boolean` field), in Angular (React's:
// ui/query-builder/values/boolean-value.tsx): the registry's Switch, on for
// `true`.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiQueryBuilderBooleanValue]",
    imports: [SWITCH],
    host: { class: "contents" },
    template: `
        <button
            fuiSwitchRoot
            [attr.data-query-builder-part]="attribute('data-query-builder-part')"
            [attr.data-node-id]="attribute('data-node-id')"
            [attr.data-disabled]="attribute('data-disabled')"
            [attr.aria-invalid]="attribute('aria-invalid')"
            [attr.aria-label]="name()"
            [checked]="state().value === true"
            [disabled]="state().disabled"
            (checkedChange)="set()($event)"
            [class]="classes()"
        >
            <span fuiSwitchThumb></span>
        </button>
    `,
})
export class QueryBuilderBooleanValue {
    readonly state = input.required<TextValueProps["state"]>();
    readonly control = input.required<TextValueProps["control"]>();
    readonly set = input.required<TextValueProps["set"]>();
    readonly name = input.required<TextValueProps["name"]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(query.toggle(), this.userClass()),
    );

    protected attribute(name: string) {
        return this.control()[name] ?? null;
    }
}
