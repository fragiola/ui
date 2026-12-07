import { Component, computed, input } from "@angular/core";
import { injectGroupCombinator } from "@fragiola/query-builder-angular";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { SEGMENTED_CONTROL } from "#/ui/segmented-control";
import { type Labels, wordFor } from "../labels";

// A group's combinator as a segmented control, in Angular (React's:
// ui/query-builder/controls/combinator-control.tsx): every configured
// combinator side by side, the group's checked — the registry's
// SegmentedControl (one tab stop, the arrows move and check, RTL), wired by
// the package's `injectGroupCombinator`. Each combinator shows its name,
// upper case (AND, OR), unless `labels` names it. The group is the
// enclosing group unless given `groupId`. Named "Combinator" unless given
// an `aria-label`. QueryBuilderCombinator, the package's button, is the
// compact alternative: a press switches to the next one.
//
//   <div fuiQueryBuilderCombinatorControl></div>
//
// A component whose element is `contents`: the SegmentedControl's Root,
// itself a component, is the box it renders, with the control's attributes
// (`data-query-builder-part`, `data-node-id`, `data-disabled`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiQueryBuilderCombinatorControl]",
    imports: [SEGMENTED_CONTROL],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        @let state = control.state();
        <div
            fuiSegmentedControlRoot
            [attr.data-query-builder-part]="attribute('data-query-builder-part')"
            [attr.data-node-id]="attribute('data-node-id')"
            [attr.data-disabled]="attribute('data-disabled')"
            [attr.aria-label]="label()"
            [value]="state.combinator"
            [disabled]="state.disabled"
            (valueChange)="pick($event)"
            [class]="classes()"
        >
            @for (combinator of state.combinators; track combinator) {
                <button fuiSegmentedControlItem [value]="combinator">{{ word(combinator) }}</button>
            }
        </div>
    `,
})
export class QueryBuilderCombinatorControl {
    /** The group (default: the enclosing group). */
    readonly groupId = input<string>();
    /** Words for combinators, by name: their names unless given. */
    readonly labels = input<Labels>();
    readonly label = input("Combinator", { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly control = injectGroupCombinator(() => this.groupId());
    protected readonly classes = computed(() =>
        cn(query.combinatorControl(), this.userClass()),
    );

    protected attribute(name: string) {
        return this.control.props()[name] ?? null;
    }

    protected word(combinator: string) {
        return wordFor(combinator, this.labels(), {});
    }

    protected pick(next: unknown) {
        if (typeof next === "string") this.control.set(next);
    }
}
