import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    contentChild,
    Directive,
    inject,
    input,
    TemplateRef,
} from "@angular/core";
import {
    QueryBuilderCombinator as CombinatorPrimitive,
    QueryBuilderEmpty as EmptyPrimitive,
    QueryBuilderGroup as GroupPrimitive,
    QueryBuilderHandle as HandlePrimitive,
    QueryBuilderNot as NotPrimitive,
    type QueryBuilderChildContext,
    QueryBuilderChildTemplate,
    QueryBuilderItem,
    QueryBuilderRoot as RootPrimitive,
    QueryBuilderRule as RulePrimitive,
    QueryBuilderRules as RulesPrimitive,
} from "@fragiola/query-builder-angular";
import { DropIndicator as DropIndicatorPrimitive } from "@fragiola/query-builder-angular/drag-and-drop";
import { LucideGripVertical } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { query } from "#/families/query";
import { TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// The query builder's parts, styled, in Angular (React's:
// ui/query-builder/parts.tsx). The model, the structure's keyboard (one tab
// stop, the arrows between the handles), the focus after an edit,
// validation, drag and drop and the formats come from
// @fragiola/query-builder-angular; appearance comes from the `query`
// family. Each part is a directive (a component where it renders markup of
// its own) on the consumer's element over the package's directive of the
// same name, composed through `hostDirectives`, and adds only its member's
// classes, merged with the consumer's `class`. The part's node is its
// selector's value, as the package's (`[fuiQueryBuilderGroup]="child.id"`),
// else the enclosing node. A class that depends on the part's state is a
// `data-*` selector, or a binding of the consumer's on the part's `state()`
// (its exportAs): React's function `className`. The drag and drop entry's
// DropIndicator is one of them.
//
//   <div [fuiQueryBuilderRoot]="model" [features]="features">
//     <div fuiQueryBuilderGroup aria-label="Query">
//       <div fuiQueryBuilderHeader>
//         <button type="button" fuiQueryBuilderHandle aria-label="Query"></button>
//         <button type="button" fuiQueryBuilderCombinator></button>
//         <div fuiQueryBuilderActions>…</div>
//       </div>
//       <div fuiQueryBuilderRules>
//         <ng-template let-child>…a group or a rule, `child.id` its node…</ng-template>
//       </div>
//       <ng-template fuiQueryBuilderEmpty>No rules yet.</ng-template>
//       <ng-template fuiQueryBuilderDropIndicator />
//     </div>
//   </div>
//
// Rules renders each child in its item element from the consumer's
// `<ng-template let-child>` (React's children function), and the parts that
// exist only in a state (Empty, DropIndicator) take the consumer's
// `<ng-template>`, as an overlay's Content does: their element is the
// layer's, created while the state holds. A node inside a child's template
// is given its id (`child.id`), as React's examples do: the template is the
// consumer's, declared outside the item it is stamped in.
//
// Two layout pieces the package leaves to the app are parts here too: a
// group's Header (its handle, combinator, NOT and actions on one line) and
// the Actions at the inline end of a header or a rule. The controls are in
// ./controls and ./values.
//
// The package writes no text, and neither do these parts: a group's and a
// handle's accessible names are the consumer's (`aria-label`), and so are
// the combinator's and NOT's words — unless given content, the combinator
// shows its name and NOT shows "Not", upper case by the family.
//
// The model API (createQueryBuilderModel, dragAndDrop, the formats and
// parsers, the injection functions, the types) is not re-exported: it is
// imported from the package, the single source for it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class QueryBuilderPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    readonly classes = computed(() => cn(this.own, this.userClass()));
}

/**
 * The builder (`[fuiQueryBuilderRoot]="model"`): owns the engine of its
 * model and gives its parts their subscriptions. Put a Group inside (the
 * root group). With dragAndDrop() in its `features`, it marks itself
 * `data-draggable` (the handles' grab cursor): the one attribute the layer
 * adds. `(announce)` hears the engine.
 */
@Directive({
    selector: "[fuiQueryBuilderRoot]",
    exportAs: "fuiQueryBuilderRoot",
    hostDirectives: [
        {
            directive: RootPrimitive,
            inputs: ["queryBuilderRoot: fuiQueryBuilderRoot", "features"],
            outputs: ["announce"],
        },
    ],
    host: {
        "data-slot": "query-builder",
        "[attr.data-draggable]": "draggable() ? '' : null",
        "[class]": "classes()",
    },
})
export class QueryBuilderRoot extends QueryBuilderPart {
    readonly #root = inject(RootPrimitive);
    /** The root's state: `dragging`. */
    readonly state = this.#root.state;
    protected readonly own = query.root();
    protected readonly draggable = computed(() =>
        (this.#root.features() ?? []).some(
            (feature) => feature.name === "dragAndDrop",
        ),
    );
}

/**
 * A group (`role="group"`): a bordered block. Name it (`aria-label`, or
 * `aria-labelledby` its header). Without a node, the enclosing node's
 * group, else the root group.
 */
@Directive({
    selector: "[fuiQueryBuilderGroup]",
    exportAs: "fuiQueryBuilderGroup",
    hostDirectives: [
        {
            directive: GroupPrimitive,
            inputs: ["queryBuilderGroup: fuiQueryBuilderGroup"],
        },
    ],
    host: { "data-slot": "query-builder-group", "[class]": "classes()" },
})
export class QueryBuilderGroup extends QueryBuilderPart {
    /** The group's state: `not`, `level`, `disabled`, `muted`, `invalid`. */
    readonly state = inject(GroupPrimitive).state;
    protected readonly own = query.group();
}

/** A group's header: its handle, combinator, NOT and Actions, on one line. */
@Directive({
    selector: "[fuiQueryBuilderHeader]",
    host: { "data-slot": "query-builder-header", "[class]": "classes()" },
})
export class QueryBuilderHeader extends QueryBuilderPart {
    protected readonly own = query.header();
}

/**
 * The actions of a header or a rule (AddRule, AddGroup, Clone, Remove), at
 * the inline end.
 */
@Directive({
    selector: "[fuiQueryBuilderActions]",
    host: { "data-slot": "query-builder-actions", "[class]": "classes()" },
})
export class QueryBuilderActions extends QueryBuilderPart {
    protected readonly own = query.actions();
}

/**
 * A group's children (`role="list"`), one tree level in: the consumer's
 * `<ng-template let-child>` renders each one, in its item element (the
 * `item` member, before `itemClass`). The package creates a child's view
 * once, when the child appears: an edit renders no item again.
 */
@Component({
    selector: "[fuiQueryBuilderRules]",
    exportAs: "fuiQueryBuilderRules",
    imports: [QueryBuilderChildTemplate, QueryBuilderItem, NgTemplateOutlet],
    hostDirectives: [
        {
            directive: RulesPrimitive,
            inputs: ["queryBuilderRules: fuiQueryBuilderRules"],
        },
    ],
    host: { "data-slot": "query-builder-rules", "[class]": "classes()" },
    template: `<div *queryBuilderChild="let child" [queryBuilderItem]="child" [class]="itemClasses()"><ng-container [ngTemplateOutlet]="content()" [ngTemplateOutletContext]="{ $implicit: child, child: child }" /></div>`,
})
export class QueryBuilderRules extends QueryBuilderPart {
    /** The class of every item element, after the `item` member. */
    readonly itemClass = input<ClassValue>("");
    /** The list's state: `empty`, `dropTarget`. */
    readonly state = inject(RulesPrimitive).state;
    protected readonly own = query.rules();
    /** A child's content: `<ng-template let-child>`, its group or rule. */
    protected readonly content =
        contentChild.required<TemplateRef<QueryBuilderChildContext>>(
            TemplateRef,
        );
    protected readonly itemClasses = computed(() =>
        cn(query.item(), this.itemClass()),
    );
}

/**
 * A rule: a row of its handle, its controls and its actions. Invalid, it is
 * `palette-danger` by inheritance (its controls turn red).
 */
@Directive({
    selector: "[fuiQueryBuilderRule]",
    exportAs: "fuiQueryBuilderRule",
    hostDirectives: [
        {
            directive: RulePrimitive,
            inputs: ["queryBuilderRule: fuiQueryBuilderRule"],
        },
    ],
    host: { "data-slot": "query-builder-rule", "[class]": "classes()" },
})
export class QueryBuilderRule extends QueryBuilderPart {
    /** The rule's state: `disabled`, `muted`, `invalid`. */
    readonly state = inject(RulePrimitive).state;
    protected readonly own = query.rule();
}

/**
 * A node's handle, on the consumer's button: the structure's tab stop and,
 * with dragAndDrop(), the drag handle. A grip icon unless it has content of
 * its own; name it (`aria-label`).
 */
@Component({
    selector: "[fuiQueryBuilderHandle]",
    exportAs: "fuiQueryBuilderHandle",
    imports: [LucideGripVertical],
    hostDirectives: [
        {
            directive: HandlePrimitive,
            inputs: ["queryBuilderHandle: fuiQueryBuilderHandle"],
        },
    ],
    host: { "data-slot": "query-builder-handle", "[class]": "classes()" },
    template: `<ng-content><svg lucideGripVertical aria-hidden="true"></svg></ng-content>`,
})
export class QueryBuilderHandle extends QueryBuilderPart {
    /** The handle's state: `tabStop`, `disabled`, `dragging`. */
    readonly state = inject(HandlePrimitive).state;
    protected readonly own = query.handle();
}

/**
 * The combinator as the package's button, on the consumer's button: a
 * press switches the group to the next one. Clickable's small outline
 * button; its name unless it has content of its own. CombinatorControl
 * shows them all side by side instead.
 */
@Component({
    selector: "[fuiQueryBuilderCombinator]",
    exportAs: "fuiQueryBuilderCombinator",
    hostDirectives: [
        {
            directive: CombinatorPrimitive,
            inputs: ["queryBuilderCombinator: fuiQueryBuilderCombinator"],
        },
    ],
    host: { "data-slot": "query-builder-combinator", "[class]": "classes()" },
    template: `<ng-content>{{ state().combinator }}</ng-content>`,
})
export class QueryBuilderCombinator extends QueryBuilderPart {
    /** The combinator's state: `combinator`, `combinators`, `disabled`. */
    readonly state = inject(CombinatorPrimitive).state;
    protected readonly own = cn(
        clickable({ variant: "outline", size: "sm" }),
        query.combinator(),
    );
}

/**
 * A group's negation, a toggle (`aria-pressed`), on the consumer's button:
 * Clickable's small outline button, `current` while pressed. "Not" unless
 * it has content of its own.
 */
@Component({
    selector: "[fuiQueryBuilderNot]",
    exportAs: "fuiQueryBuilderNot",
    hostDirectives: [
        {
            directive: NotPrimitive,
            inputs: ["queryBuilderNot: fuiQueryBuilderNot"],
        },
    ],
    host: { "data-slot": "query-builder-not", "[class]": "classes()" },
    template: `<ng-content>Not</ng-content>`,
})
export class QueryBuilderNot extends QueryBuilderPart {
    /** The toggle's state: `not`, `disabled`. */
    readonly state = inject(NotPrimitive).state;
    protected readonly own = cn(
        clickable({ variant: "outline", size: "sm" }),
        query.not(),
    );
}

/** A part on the consumer's `<ng-template>` whose element the layer creates while its state holds. */
@Directive()
abstract class QueryBuilderTemplatePart extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    /** The node, its selector's value (a bare attribute: the enclosing one). */
    abstract readonly given: () => string | undefined;
    readonly nodeId = computed(() => this.given() || undefined);
    readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** The package's empty state around an Empty's template. */
@Component({
    selector: "fui-query-builder-empty-frame",
    imports: [EmptyPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<div *queryBuilderEmpty="empty.nodeId()" data-slot="query-builder-empty" [class]="empty.classes()"><ng-container [ngTemplateOutlet]="empty.template" /></div>`,
})
class QueryBuilderEmptyFrame {
    protected readonly empty = inject(QueryBuilderEmpty);
}

/**
 * A group's empty state, on the consumer's `<ng-template>`: rendered only
 * while the group has no children. Its message and actions are the
 * consumer's. Put it beside the group's Rules, never inside.
 */
@Directive({ selector: "[fuiQueryBuilderEmpty]" })
export class QueryBuilderEmpty extends QueryBuilderTemplatePart {
    readonly given = input<string | undefined>(undefined, {
        alias: "fuiQueryBuilderEmpty",
    });
    protected readonly own = query.empty();
    protected readonly frame = QueryBuilderEmptyFrame;
}

/** The drag and drop entry's indicator for a DropIndicator. */
@Component({
    selector: "fui-query-builder-drop-indicator-frame",
    imports: [DropIndicatorPrimitive],
    host: { class: "contents" },
    template: `<div *queryBuilderDropIndicator="drop.nodeId()" data-slot="query-builder-drop-indicator" [class]="drop.classes()"></div>`,
})
class QueryBuilderDropIndicatorFrame {
    protected readonly drop = inject(QueryBuilderDropIndicator);
}

/**
 * Where a drag would drop, from the drag and drop entry, on the consumer's
 * `<ng-template>`: put one inside each rule and group (after its content).
 * Rendered only while a drag targets its node. Needs dragAndDrop() on the
 * Root.
 */
@Directive({ selector: "[fuiQueryBuilderDropIndicator]" })
export class QueryBuilderDropIndicator extends QueryBuilderTemplatePart {
    readonly given = input<string | undefined>(undefined, {
        alias: "fuiQueryBuilderDropIndicator",
    });
    protected readonly own = query.dropIndicator();
    protected readonly frame = QueryBuilderDropIndicatorFrame;
}
