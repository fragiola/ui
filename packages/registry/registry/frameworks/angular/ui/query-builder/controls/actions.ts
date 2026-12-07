import { Component, computed, Directive, input } from "@angular/core";
import {
    injectGroup,
    injectQueryBuilder,
    injectRule,
} from "@fragiola/query-builder-angular";
import { LucideCopy, LucidePlus, LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// The structure's actions, in Angular (React's:
// ui/query-builder/controls/actions.tsx), with Clickable's surface on the
// consumer's button: each one runs one command of the package's model, so
// it is undoable, vetoable and announced like any other. Disabled with
// their node (a disabled node refuses edits).
//
//   <button fuiQueryBuilderAddRule>    `rule.add` into a group: a ghost button, "Rule" with a plus
//   <button fuiQueryBuilderAddGroup>   `group.add` into a group (disabled where `maxLevels`
//                                      refuses one): a ghost button, "Group" with a plus
//   <button fuiQueryBuilderClone>      `node.clone` of a rule or a group, after it: an icon button
//   <button fuiQueryBuilderRemove>     `node.remove` of a rule or a group: an icon button
//
// AddRule and AddGroup act on the enclosing group (or the root group)
// unless given `groupId`; Clone and Remove on the enclosing rule or group
// unless given `nodeId` — never the root group, which is the query. The
// words are English defaults: AddRule and AddGroup show "Rule" and "Group"
// and are named "Add rule" and "Add group", Clone and Remove "Duplicate"
// and "Remove", unless given content or an `aria-label`. React's
// Clickable.Button is the consumer's button wearing `clickable` here, its
// `type`, `disabled` and `data-disabled` the action's own (Fragiola
// Primitives' Button takes its `disabled` from an input only its element's
// template could bind).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

// "Add <noun>": built, so the class guard does not read "Add group" as a
// class list ("group" is a Tailwind class).
const addName = (noun: string) => `Add ${noun}`;

/** An action: Clickable's surface and the model it runs on. */
@Directive({
    host: {
        type: "button",
        "[attr.disabled]": "disabled() ? '' : null",
        "[attr.data-disabled]": "disabled() ? '' : null",
        "[attr.aria-label]": "label()",
        "[class]": "classes()",
        "(click)": "run()",
    },
})
abstract class QueryBuilderAction {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    abstract readonly label: () => string;
    protected readonly qb = injectQueryBuilder();
    protected abstract readonly look: Parameters<typeof clickable>[0];
    protected abstract disabled(): boolean;
    protected abstract run(): void;
    protected readonly classes = computed(() =>
        cn(
            clickable({ ...this.look, disabled: this.disabled() || undefined }),
            this.userClass(),
        ),
    );
}

/** Adds a rule to its group: a ghost button, "Rule" with a plus. */
@Component({
    selector: "[fuiQueryBuilderAddRule]",
    imports: [LucidePlus],
    template: `<ng-content><svg lucidePlus aria-hidden="true"></svg>Rule</ng-content>`,
})
export class QueryBuilderAddRule extends QueryBuilderAction {
    /** The group (default: the enclosing group, else the root group). */
    readonly groupId = input<string>();
    readonly label = input(addName("rule"), { alias: "aria-label" });
    readonly #group = injectGroup(() => this.groupId());
    protected readonly look = { variant: "ghost", size: "sm" } as const;
    protected disabled() {
        return this.#group.state().disabled;
    }
    protected run() {
        this.qb
            .model()
            .run("rule.add", { groupId: this.#group.state().nodeId });
    }
}

/** Adds a group to its group: a ghost button, "Group" with a plus; disabled where `maxLevels` refuses one. */
@Component({
    selector: "[fuiQueryBuilderAddGroup]",
    imports: [LucidePlus],
    template: `<ng-content><svg lucidePlus aria-hidden="true"></svg>Group</ng-content>`,
})
export class QueryBuilderAddGroup extends QueryBuilderAction {
    /** The group (default: the enclosing group, else the root group). */
    readonly groupId = input<string>();
    readonly label = input(addName("group"), { alias: "aria-label" });
    readonly #group = injectGroup(() => this.groupId());
    // a group's depth never changes while it stands: `maxLevels` decides once
    readonly #refused = computed(
        () =>
            !this.qb
                .model()
                .can("group.add", { groupId: this.#group.state().nodeId }),
    );
    protected readonly look = { variant: "ghost", size: "sm" } as const;
    protected disabled() {
        return this.#group.state().disabled || this.#refused();
    }
    protected run() {
        this.qb
            .model()
            .run("group.add", { groupId: this.#group.state().nodeId });
    }
}

/** Duplicates its rule or group, after it: an icon button. */
@Component({
    selector: "[fuiQueryBuilderClone]",
    imports: [LucideCopy],
    template: `<ng-content><svg lucideCopy aria-hidden="true"></svg></ng-content>`,
})
export class QueryBuilderClone extends QueryBuilderAction {
    /** The node (default: the enclosing rule or group). */
    readonly nodeId = input<string>();
    readonly label = input("Duplicate", { alias: "aria-label" });
    readonly #node = injectRule(() => this.nodeId());
    protected readonly look = {
        variant: "icon",
        shape: "square",
        size: "sm",
    } as const;
    protected disabled() {
        return this.#node.state().disabled;
    }
    protected run() {
        this.qb
            .model()
            .run("node.clone", { nodeId: this.#node.state().nodeId });
    }
}

/** Removes its rule or group: an icon button. */
@Component({
    selector: "[fuiQueryBuilderRemove]",
    imports: [LucideX],
    template: `<ng-content><svg lucideX aria-hidden="true"></svg></ng-content>`,
})
export class QueryBuilderRemove extends QueryBuilderAction {
    /** The node (default: the enclosing rule or group). */
    readonly nodeId = input<string>();
    readonly label = input("Remove", { alias: "aria-label" });
    readonly #node = injectRule(() => this.nodeId());
    protected readonly look = {
        variant: "icon",
        shape: "square",
        size: "sm",
    } as const;
    protected disabled() {
        return this.#node.state().disabled;
    }
    protected run() {
        this.qb
            .model()
            .run("node.remove", { nodeId: this.#node.state().nodeId });
    }
}
