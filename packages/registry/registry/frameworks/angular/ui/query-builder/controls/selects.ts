import { Component, computed, Directive, input } from "@angular/core";
import {
    type ControlResult,
    injectRuleField,
    injectRuleOperator,
    injectRuleValueSource,
    type ValueSource,
} from "@fragiola/query-builder-angular";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { SELECT } from "#/ui/select";
import {
    type FieldLabels,
    fieldLabel,
    type Labels,
    OPERATOR_LABELS,
    VALUE_SOURCE_LABELS,
    wordFor,
} from "../labels";

// A rule's field, operator and value-source controls, in Angular (React's:
// ui/query-builder/controls/selects.tsx): the registry's Select
// (`field.row` + `popup` + `menu`), wired by the package's injection
// functions (`injectRuleField`, `injectRuleOperator`,
// `injectRuleValueSource`). The trigger carries the part's attributes
// (`data-query-builder-part`, `data-node-id`, `data-disabled`) and its own
// `data-slot`. Choosing runs the part's command: a new field resets the
// operator and the value to the field's defaults, a new operator resets
// what no longer fits (the package's rules). Each reads its rule from the
// enclosing rule unless given `ruleId`. Name it (`aria-label`): "Field",
// "Operator" and "Value source" unless given.
//
//   <div fuiQueryBuilderFieldSelect [fields]="fields"></div>
//   <div fuiQueryBuilderOperatorSelect></div>
//   <div fuiQueryBuilderValueSourceSelect></div>
//
// Each is a component whose element is `contents`: the Select's trigger is
// the box it renders, from one template (React's NameSelect).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** One of a few names, in words: the select every control here is. */
const NAME_SELECT = `
    @if (shown()) {
        <ng-container
            fuiSelectRoot
            [items]="items()"
            [value]="control.state().value"
            [disabled]="control.state().disabled"
            (valueChange)="pick($event)"
        >
            <button
                fuiSelectTrigger
                [attr.data-query-builder-part]="attribute('data-query-builder-part')"
                [attr.data-node-id]="attribute('data-node-id')"
                [attr.data-disabled]="attribute('data-disabled')"
                [attr.aria-label]="label()"
                [class]="classes()"
            >
                <span fuiSelectValue></span>
            </button>
            <ng-template fuiSelectContent>
                @for (item of items(); track item.value) {
                    <div fuiSelectItem [value]="item.value">{{ item.label }}</div>
                }
            </ng-template>
        </ng-container>
    }
`;

/** What a name select reads: its current name, its names and their words. */
type NameControl = Pick<ControlResult<unknown, string>, "props"> & {
    readonly state: () => {
        readonly value: string;
        readonly names: readonly string[];
        readonly disabled: boolean;
    };
    readonly set: (name: string) => void;
};

/** A name select: the rule (`ruleId`), its name, its class, its words. */
@Directive({ host: { class: "contents", "[attr.aria-label]": "null" } })
abstract class NameSelect {
    /** The rule (default: the enclosing rule). */
    readonly ruleId = input<string>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    abstract readonly label: () => string;
    protected abstract readonly control: NameControl;
    protected abstract word(name: string): string;
    protected readonly items = computed(() =>
        this.control
            .state()
            .names.map((name) => ({ value: name, label: this.word(name) })),
    );
    protected readonly classes = computed(() =>
        cn(query.select(), this.userClass()),
    );

    protected shown() {
        return true;
    }

    protected attribute(name: string) {
        return this.control.props()[name] ?? null;
    }

    protected pick(next: unknown) {
        if (typeof next === "string") this.control.set(next);
    }
}

/**
 * The field control. Its options are every configured field, each shown by
 * its `label` in `fields` (the configs given to createQueryBuilderModel),
 * else its name: the model keeps no label to read back.
 */
@Component({
    selector: "[fuiQueryBuilderFieldSelect]",
    imports: [SELECT],
    template: NAME_SELECT,
})
export class QueryBuilderFieldSelect extends NameSelect {
    /** The field configs, for their labels (`{ name, label }`). */
    readonly fields = input<FieldLabels>();
    readonly label = input("Field", { alias: "aria-label" });
    readonly #ruleField = injectRuleField(() => this.ruleId());
    protected readonly control: NameControl = {
        props: this.#ruleField.props,
        state: computed(() => {
            const { field, fields, disabled } = this.#ruleField.state();
            return { value: field, names: fields, disabled };
        }),
        set: (name) => this.#ruleField.set(name),
    };
    protected word(name: string) {
        return fieldLabel(this.fields(), name);
    }
}

/**
 * The operator control. Its options are the rule's field's operators, in
 * English words ("is", "contains", "is between"…) unless `labels` names
 * them; an operator of the app's own shows its name.
 */
@Component({
    selector: "[fuiQueryBuilderOperatorSelect]",
    imports: [SELECT],
    template: NAME_SELECT,
})
export class QueryBuilderOperatorSelect extends NameSelect {
    /** Words for operators, by name: over the English defaults. */
    readonly labels = input<Labels>();
    readonly label = input("Operator", { alias: "aria-label" });
    readonly #operator = injectRuleOperator(() => this.ruleId());
    protected readonly control: NameControl = {
        props: this.#operator.props,
        state: computed(() => {
            const { operator, operators, disabled } = this.#operator.state();
            return { value: operator, names: operators, disabled };
        }),
        set: (name) => this.#operator.set(name),
    };
    protected word(name: string) {
        return wordFor(name, this.labels(), OPERATOR_LABELS);
    }
}

/**
 * The value-source control: a value, or another field to compare with
 * ("Value", "Field" unless `labels` names them). Rendered only when the
 * rule's field allows more than one source (its `valueSources`).
 */
@Component({
    selector: "[fuiQueryBuilderValueSourceSelect]",
    imports: [SELECT],
    template: NAME_SELECT,
})
export class QueryBuilderValueSourceSelect extends NameSelect {
    /** Words for the sources (`value`, `field`): over the defaults. */
    readonly labels = input<Labels>();
    readonly label = input("Value source", { alias: "aria-label" });
    readonly #source = injectRuleValueSource(() => this.ruleId());
    protected readonly control: NameControl = {
        props: this.#source.props,
        state: computed(() => {
            const { valueSource, valueSources, disabled } =
                this.#source.state();
            return { value: valueSource, names: valueSources, disabled };
        }),
        set: (name) => this.#source.set(name as ValueSource),
    };
    protected override shown() {
        return this.#source.state().valueSources.length >= 2;
    }
    protected word(name: string) {
        return wordFor(name, this.labels(), VALUE_SOURCE_LABELS);
    }
}
