import { Component, computed, Directive, input } from "@angular/core";
import {
    EditableArea as EditableAreaPrimitive,
    EditableCancelTrigger as EditableCancelTriggerPrimitive,
    EditableEditTrigger as EditableEditTriggerPrimitive,
    EditableInput as EditableInputPrimitive,
    EditablePreview as EditablePreviewPrimitive,
    EditableRoot as EditableRootPrimitive,
    EditableSubmitTrigger as EditableSubmitTriggerPrimitive,
} from "@fragiola/primitives-angular/editable";
import { LucideCheck, LucidePencil, LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Editable — a text that turns into a field to edit it in place, in Angular
// (React's: ui/editable.tsx, which lists the keys and the parts).
// Primitives-backed: Fragiola Primitives' Editable starts, commits and
// reverts the edit and returns the focus. The look is the field's: the Area
// is the box, stroked only while editing. Each part is a directive (or,
// when it renders an icon, a component) on the consumer's own element:
//
//   <div fuiEditableRoot [(value)]="name" (valueCommit)="save($event.value)">
//     <div fuiEditableArea>
//       <span fuiEditablePreview></span>
//       <input fuiEditableInput aria-labelledby="name-label" />
//     </div>
//     <button fuiEditableEditTrigger aria-label="Edit"></button>     a pencil unless given content
//     <button fuiEditableSubmitTrigger aria-label="Save"></button>   a check
//     <button fuiEditableCancelTrigger aria-label="Cancel"></button> a cross
//   </div>
//
//   <div fuiEditableTemplateSimple aria-labelledby="name-label" defaultValue="…"></div>
//
// React's `Editable.Template.Simple` is EditableTemplateSimple, in the
// EDITABLE array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class EditablePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "value",
    "defaultValue",
    "activationMode",
    "submitMode",
    "placeholder",
    "maxLength",
    "disabled",
    "readOnly",
    "required",
    "name",
    "id",
];

const ROOT_OUTPUTS = [
    "valueChange",
    "valueChangeDetails",
    "valueCommit",
    "valueRevert",
];

/** The Root's look, shared by Root and Template.Simple (each composes the primitive itself). */
@Directive({ host: { "data-slot": "editable", "[class]": "classes()" } })
abstract class EditableRootPart extends EditablePart {
    protected readonly own = cn(
        foundation.disabled(),
        "flex w-full min-w-0 items-start gap-1",
    );
}

/** Root — a row: the Area, then the triggers; dimmed when disabled. `[(value)]` and the rest go to the primitive. */
@Directive({
    selector: "[fuiEditableRoot]",
    hostDirectives: [
        {
            directive: EditableRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
})
export class EditableRoot extends EditableRootPart {}

/** Area — the box (`field.row`), stroked only while editing; rings while the Input has the focus. */
@Directive({
    selector: "[fuiEditableArea]",
    hostDirectives: [EditableAreaPrimitive],
    host: { "data-slot": "editable-area", "[class]": "classes()" },
})
export class EditableArea extends EditablePart {
    protected readonly own = cn(
        field.row(),
        "min-w-0 flex-1 not-data-editing:border-transparent",
    );
}

/** Preview — the text (`accent`), the `hover` fill and the inset ring; the placeholder is secondary text. */
@Directive({
    selector: "[fuiEditablePreview]",
    hostDirectives: [EditablePreviewPrimitive],
    host: { "data-slot": "editable-preview", "[class]": "classes()" },
})
export class EditablePreview extends EditablePart {
    protected readonly own = cn(
        foundation.hover(),
        foundation.focusInset(),
        `
        block min-h-control w-full min-w-0 cursor-text truncate
        px-3 py-2 text-sm text-palette-accent
        data-placeholder:text-palette-accent/85
        data-disabled:pointer-events-none data-readonly:pointer-events-none
        `,
    );
}

/** Input — the bare control (`field.control`); name it. */
@Directive({
    selector: "[fuiEditableInput]",
    hostDirectives: [EditableInputPrimitive],
    host: { "data-slot": "editable-input", "[class]": "classes()" },
})
export class EditableInput extends EditablePart {
    protected readonly own = field.control();
}

/** A trigger: a ghost square Clickable. */
const TRIGGER = cn(
    clickable({ variant: "ghost", shape: "square" }),
    foundation.disabled(),
    foundation.secondary(),
    "shrink-0",
);

/** EditTrigger — a pencil unless given content, hidden while editing; name it. */
@Component({
    selector: "[fuiEditableEditTrigger]",
    imports: [LucidePencil],
    hostDirectives: [EditableEditTriggerPrimitive],
    host: { "data-slot": "editable-edit-trigger", "[class]": "classes()" },
    template: `<ng-content><svg lucidePencil></svg></ng-content>`,
})
export class EditableEditTrigger extends EditablePart {
    protected readonly own = TRIGGER;
}

/** SubmitTrigger — a check unless given content, shown while editing; name it. */
@Component({
    selector: "[fuiEditableSubmitTrigger]",
    imports: [LucideCheck],
    hostDirectives: [EditableSubmitTriggerPrimitive],
    host: { "data-slot": "editable-submit-trigger", "[class]": "classes()" },
    template: `<ng-content><svg lucideCheck></svg></ng-content>`,
})
export class EditableSubmitTrigger extends EditablePart {
    protected readonly own = TRIGGER;
}

/** CancelTrigger — a cross unless given content, shown while editing; name it. */
@Component({
    selector: "[fuiEditableCancelTrigger]",
    imports: [LucideX],
    hostDirectives: [EditableCancelTriggerPrimitive],
    host: { "data-slot": "editable-cancel-trigger", "[class]": "classes()" },
    template: `<ng-content><svg lucideX></svg></ng-content>`,
})
export class EditableCancelTrigger extends EditablePart {
    protected readonly own = TRIGGER;
}

/**
 * Template.Simple — the common editable: the Area with its Preview and
 * Input, then an EditTrigger ("Edit"), a SubmitTrigger ("Save") and a
 * CancelTrigger ("Cancel"). A component on the consumer's element, which
 * is the Root (its look and its primitive): every Root input and output is
 * forwarded, the `class` to the root; `aria-label` and `aria-labelledby` name the Input (a `<label for>`
 * names it through the Root's `id`), and leave the root.
 */
@Component({
    selector: "[fuiEditableTemplateSimple]",
    imports: [
        EditableArea,
        EditablePreview,
        EditableInput,
        EditableEditTrigger,
        EditableSubmitTrigger,
        EditableCancelTrigger,
    ],
    hostDirectives: [
        {
            directive: EditableRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: {
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    template: `
        <div fuiEditableArea>
            <span fuiEditablePreview></span>
            <input fuiEditableInput [attr.aria-label]="ariaLabel() ?? null" [attr.aria-labelledby]="ariaLabelledby() ?? null" />
        </div>
        <button fuiEditableEditTrigger aria-label="Edit"></button>
        <button fuiEditableSubmitTrigger aria-label="Save"></button>
        <button fuiEditableCancelTrigger aria-label="Cancel"></button>
    `,
})
export class EditableTemplateSimple extends EditableRootPart {
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
}

/** Editable's directives and components, for a component's `imports`. */
export const EDITABLE = [
    EditableRoot,
    EditableArea,
    EditablePreview,
    EditableInput,
    EditableEditTrigger,
    EditableSubmitTrigger,
    EditableCancelTrigger,
    EditableTemplateSimple,
] as const;
