import { Component, computed, input } from "@angular/core";
import type { JsonValue } from "@fragiola/query-builder-angular";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { TAGS_INPUT } from "#/ui/tags-input";
import type { TextValueProps } from "./text-value";

// A list of typed values (`in`, `notIn` on text, a number or a date), in
// Angular (React's: ui/query-builder/values/list-value.tsx): the registry's
// Tags Input, each value a chip — Enter or a comma adds what is typed,
// Backspace removes the last. Numbers are kept numbers (a text that is not
// one stays text, which the package calls invalid). An invalid rule turns
// it danger by palette inheritance from the rule.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiQueryBuilderListValue]",
    imports: [TAGS_INPUT],
    host: { class: "contents" },
    // the part's attributes on the box; its input is named, not marked
    template: `
        <div
            fuiTagsInputTemplateSimple
            [attr.data-query-builder-part]="attribute('data-query-builder-part')"
            [attr.data-node-id]="attribute('data-node-id')"
            [attr.data-disabled]="attribute('data-disabled')"
            [aria-label]="name()"
            [disabled]="state().disabled"
            [value]="tags()"
            (valueChange)="change($event)"
            [class]="classes()"
        ></div>
    `,
})
export class QueryBuilderListValue {
    readonly state = input.required<TextValueProps["state"]>();
    readonly control = input.required<TextValueProps["control"]>();
    readonly set = input.required<TextValueProps["set"]>();
    readonly name = input.required<TextValueProps["name"]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(query.value(), this.userClass()),
    );
    protected readonly tags = computed(() => {
        const { value } = this.state();
        return (Array.isArray(value) ? value : []).map((each) => String(each));
    });

    protected attribute(name: string) {
        return this.control()[name] ?? null;
    }

    protected change(tags: readonly string[]) {
        const { editor } = this.state();
        this.set()(
            tags.map((tag): JsonValue => {
                if (editor !== "number") return tag;
                const number = Number(tag);
                return tag.trim() !== "" && Number.isFinite(number)
                    ? number
                    : tag;
            }),
        );
    }
}
