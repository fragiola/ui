import { Component, input } from "@angular/core";
import {
    type FieldOption,
    injectRuleValue,
    type JsonValue,
} from "@fragiola/query-builder-angular";
import type { cn } from "#/lib/cn";
import { type FieldLabels, fieldLabel } from "../labels";
import { QueryBuilderBooleanValue } from "./boolean-value";
import { QueryBuilderListValue } from "./list-value";
import { QueryBuilderMultiselectValue } from "./multiselect-value";
import { QueryBuilderSelectValue } from "./select-value";
import { QueryBuilderTextValue } from "./text-value";

// A rule's value control, in Angular (React's:
// ui/query-builder/values/value.tsx): the editor the package calls for
// (`injectRuleValue`: the field's datatype, the operator's arity and the
// value source decide it), each one a piece composed from the registry's
// fields:
//
//   text, number, date   QueryBuilderTextValue: Input in a Field frame (two
//                        for between) — QueryBuilderListValue, a Tags
//                        Input, for a list (`in`)
//   select               QueryBuilderSelectValue: Select
//   multiselect          QueryBuilderMultiselectValue: a multiple Combobox
//                        with chips
//   checkbox             QueryBuilderBooleanValue: Switch
//   none                 nothing (a null check takes no value)
//
// Another field as the source is a select over the fields it may name, each
// shown by its label in `fields`. Typing renders this control only (the
// package's rule). Named "Value" unless given an `aria-label`. The rule is
// the enclosing rule unless given `ruleId`.
//
//   <div fuiQueryBuilderValue [fields]="fields"></div>
//
// A component whose element is `contents`: the piece is the box.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiQueryBuilderValue]",
    imports: [
        QueryBuilderTextValue,
        QueryBuilderListValue,
        QueryBuilderSelectValue,
        QueryBuilderMultiselectValue,
        QueryBuilderBooleanValue,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        @let state = control.state();
        @if (state.valueSource === "field") {
            <div fuiQueryBuilderSelectValue [state]="state" [control]="control.props()" [set]="set" [name]="name()" [optionText]="fieldText" [class]="userClass()"></div>
        } @else {
            @switch (state.editor) {
                @case ("none") {}
                @case ("select") {
                    <div fuiQueryBuilderSelectValue [state]="state" [control]="control.props()" [set]="set" [name]="name()" [class]="userClass()"></div>
                }
                @case ("multiselect") {
                    <div fuiQueryBuilderMultiselectValue [state]="state" [control]="control.props()" [set]="set" [name]="name()" [class]="userClass()"></div>
                }
                @case ("checkbox") {
                    <div fuiQueryBuilderBooleanValue [state]="state" [control]="control.props()" [set]="set" [name]="name()" [class]="userClass()"></div>
                }
                @default {
                    @if (state.arity === "n") {
                        <div fuiQueryBuilderListValue [state]="state" [control]="control.props()" [set]="set" [name]="name()" [class]="userClass()"></div>
                    } @else {
                        <div fuiQueryBuilderTextValue [state]="state" [control]="control.props()" [set]="set" [name]="name()" [class]="userClass()"></div>
                    }
                }
            }
        }
    `,
})
export class QueryBuilderValue {
    /** The field configs, for the labels of a field compared with. */
    readonly fields = input<FieldLabels>();
    /** The rule (default: the enclosing rule). */
    readonly ruleId = input<string>();
    readonly name = input("Value", { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly control = injectRuleValue(() => this.ruleId());
    protected readonly set = (value: JsonValue) => this.control.set(value);
    protected readonly fieldText = (option: FieldOption) =>
        fieldLabel(this.fields(), String(option.value));
}
