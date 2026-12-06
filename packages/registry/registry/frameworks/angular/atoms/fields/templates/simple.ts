import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    input,
    output,
    TemplateRef,
} from "@angular/core";
import { field } from "#/families/field";
import type { cn } from "#/lib/cn";
import { FIELD, FieldRoot } from "#/ui/field";
import { Input } from "../input";

// Input.Template.Simple, in Angular (React's: atoms/fields/templates/
// simple.tsx, which holds the three rules and the ceiling of seven props).
// A component on the consumer's element, which is the Field.Root:
//
//   <div fuiTemplateSimple label="Store address" placeholder="my-store"
//        [addon]="{ inline: { start: 'https://' } }" required></div>
//
// label, description, error, required, inset (inside, start/end), addon
// (outside, four sides) and bodyClass (React's className: the palette
// channel, on the body). A piece of content is text, or an `<ng-template>`
// for anything richer (an icon in the inset). The input's own attributes
// (value, name, placeholder, type, …) are forwarded: behaviour, not template
// configuration.

/** A piece of the template's content: text, or a template to render. */
type Content = string | TemplateRef<unknown>;

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiTemplateSimple]",
    imports: [FIELD, Input, NgTemplateOutlet],
    hostDirectives: [FieldRoot],
    // A piece of content renders through #piece: a template, or its text,
    // with no whitespace around it (the DOM is React's).
    template: `
        <ng-template #piece let-content
            ><ng-container *ngTemplateOutlet="templateOf(content)" />{{ textOf(content) }}</ng-template
        >
        @if (label(); as content) {
            <label fuiFieldLabel
                ><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" />@if (required()) {<span aria-hidden="true">*</span>}</label
            >
        }
        <div fuiFieldRow>
            @if (addon()?.block?.start; as content) {
                <div fuiFieldAddon side="block-start"><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></div>
            }
            @if (addon()?.inline?.start; as content) {
                <div fuiFieldAddon side="inline-start"><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></div>
            }
            <div fuiFieldBody [class]="bodyClass()">
                @if (inset()?.start; as content) {
                    <span [class]="insetClass"><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></span>
                }
                <input
                    fuiInput
                    [value]="value()"
                    [defaultValue]="defaultValue()"
                    [name]="name()"
                    [disabled]="disabled()"
                    (valueChange)="valueChange.emit($event)"
                    [required]="required()"
                    [attr.type]="type() ?? null"
                    [attr.placeholder]="placeholder() ?? null"
                    [attr.autocomplete]="autocomplete() ?? null"
                    [attr.inputmode]="inputMode() ?? null"
                />
                @if (inset()?.end; as content) {
                    <span [class]="insetClass"><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></span>
                }
            </div>
            @if (addon()?.inline?.end; as content) {
                <div fuiFieldAddon side="inline-end"><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></div>
            }
            @if (addon()?.block?.end; as content) {
                <div fuiFieldAddon side="block-end"><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></div>
            }
        </div>
        @if (description(); as content) {
            <p fuiFieldDescription><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></p>
        }
        @if (error(); as content) {
            <span *fuiFieldError><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }" /></span>
        }
    `,
})
export class TemplateSimple {
    readonly label = input<Content>();
    readonly description = input<Content>();
    readonly error = input<Content>();
    readonly required = input(false, { transform: booleanAttribute });
    readonly inset = input<{ start?: Content; end?: Content }>();
    readonly addon = input<{
        inline?: { start?: Content; end?: Content };
        block?: { start?: Content; end?: Content };
    }>();
    readonly bodyClass = input<ClassValue>("");

    // The input's own attributes, forwarded.
    readonly value = input<string>();
    readonly valueChange = output<string>();
    readonly defaultValue = input("");
    readonly name = input<string>();
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly type = input<string>();
    readonly placeholder = input<string>();
    readonly autocomplete = input<string>();
    readonly inputMode = input<string>();

    /** field.inset() on the inset: a family piece, not the template's own style. */
    protected readonly insetClass = field.inset();

    protected templateOf(content: Content): TemplateRef<unknown> | null {
        return content instanceof TemplateRef ? content : null;
    }

    protected textOf(content: Content): string {
        return content instanceof TemplateRef ? "" : content;
    }
}
