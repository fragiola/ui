import {
    afterRenderEffect,
    computed,
    Directive,
    inject,
    input,
    ViewContainerRef,
} from "@angular/core";
import {
    FieldDescription as FieldDescriptionPrimitive,
    FieldError as FieldErrorPrimitive,
    FieldLabel as FieldLabelPrimitive,
    FieldRoot as FieldRootPrimitive,
} from "@fragiola/primitives-angular/field";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Field composition, in Angular (React's: ui/field.tsx, which says why there
// is no Field.Control and why the box lives on Row). Fragiola Primitives'
// Field gives the behaviour and the a11y wiring (label ↔ control,
// aria-describedby, aria-invalid, validation), the `field` family the look.
// Each part is a directive on the consumer's own element, composing the
// primitive's directive through `hostDirectives`:
//
//   <div fuiFieldRoot [invalid]="…">
//     <label fuiFieldLabel>Email</label>
//     <div fuiFieldRow>
//       <div fuiFieldAddon side="inline-start">https://</div>
//       <div fuiFieldBody>
//         <span fuiFieldInset><svg lucideSearch></svg></span>
//         <input fuiInput />                    (atoms/fields)
//       </div>
//     </div>
//     <p fuiFieldDescription>We never share it.</p>
//     <span *fuiFieldError="'valueMissing'">Enter your email.</span>
//   </div>
//
// React renders Label, Description and Error through Text's parts
// (`render={<Text.Label />}`): here the part is the consumer's element, so
// it carries Text's classes itself (TEXT_LABEL, TEXT_PARAGRAPH, TEXT_ERROR,
// restated from atoms/text), under the family's, through one cn().

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Text.Label's, Text.Paragraph's and Text.Error's own classes (atoms/text). */
const TEXT_LABEL = "text-palette-accent text-sm font-medium block";
const TEXT_PARAGRAPH = "text-palette-contrast text-sm";
const TEXT_ERROR = "palette-danger text-xs text-palette-accent";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class FieldPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "name",
    "disabled",
    "invalid",
    "validate",
    "validationMode",
];

/** Root — column: label, body, description, error. */
@Directive({
    selector: "[fuiFieldRoot]",
    hostDirectives: [{ directive: FieldRootPrimitive, inputs: ROOT_INPUTS }],
    host: { "data-slot": "field-root", "[class]": "classes()" },
})
export class FieldRoot extends FieldPart {
    protected readonly own = field.root();
}

/** ChoiceRoot — a row for checkable controls: the control first, its label beside it. */
@Directive({
    selector: "[fuiFieldChoiceRoot]",
    hostDirectives: [{ directive: FieldRootPrimitive, inputs: ROOT_INPUTS }],
    host: { "data-slot": "field-choice-root", "[class]": "classes()" },
})
export class FieldChoiceRoot extends FieldPart {
    protected readonly own = field.choiceRoot();
}

/** Label — Text.Label's typography; clicking it activates the control. */
@Directive({
    selector: "[fuiFieldLabel]",
    hostDirectives: [{ directive: FieldLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "field-label", "[class]": "classes()" },
})
export class FieldLabel extends FieldPart {
    protected readonly own = cn(TEXT_LABEL, field.label());
}

/** Row — THE BOX: border, background, height, radius and focus ring. */
@Directive({
    selector: "[fuiFieldRow]",
    host: { "data-slot": "field-row", "[class]": "classes()" },
})
export class FieldRow extends FieldPart {
    protected readonly own = field.row();
}

/** Body — the control's area inside the box, with no box of its own. */
@Directive({
    selector: "[fuiFieldBody]",
    host: { "data-slot": "field-body", "[class]": "classes()" },
})
export class FieldBody extends FieldPart {
    protected readonly own = field.body();
}

/** Inset (INSIDE) — a child of Body, inside the padding: an icon, a toggle. */
@Directive({
    selector: "[fuiFieldInset]",
    host: { "data-slot": "field-inset", "[class]": "classes()" },
})
export class FieldInset extends FieldPart {
    protected readonly own = field.inset();
}

/** Addon (OUTSIDE) — a sibling of Body inside Row, on a logical side (`inline-end` by default). */
@Directive({
    selector: "[fuiFieldAddon]",
    host: {
        "data-slot": "field-addon",
        "[attr.data-side]": "side()",
        "[class]": "classes()",
    },
})
export class FieldAddon extends FieldPart {
    readonly side = input<
        "inline-start" | "inline-end" | "block-start" | "block-end"
    >("inline-end");
    protected readonly own = field.addon();
}

/** Description — Text.Paragraph's typography, described by the control. */
@Directive({
    selector: "[fuiFieldDescription]",
    hostDirectives: [{ directive: FieldDescriptionPrimitive, inputs: ["id"] }],
    host: { "data-slot": "field-description", "[class]": "classes()" },
})
export class FieldDescription extends FieldPart {
    protected readonly own = cn(TEXT_PARAGRAPH, field.description());
}

/** The attributes Field.Error puts on its element. */
const ERROR_ATTRIBUTES = { "data-slot": "field-error" };

/**
 * Error — Text.Error's typography, shown while the field's validity matches.
 * Fragiola Primitives' Error is structural (it adds and removes its element),
 * so this one is too: `<span *fuiFieldError="'valueMissing'">…</span>`, or
 * `*fuiFieldError="true"` to show it whenever the field is invalid (React's
 * `match`). The element's own `class` merges with Text.Error's and the
 * family's when it appears. Empty, it shows the browser's messages.
 */
@Directive({
    selector: "[fuiFieldError]",
    hostDirectives: [
        {
            directive: FieldErrorPrimitive,
            inputs: [
                "fieldError: fuiFieldError",
                "fieldErrorId: fuiFieldErrorId",
            ],
        },
    ],
})
export class FieldError {
    private readonly primitive = inject(FieldErrorPrimitive);
    private readonly container = inject(ViewContainerRef);
    private readonly styled = new WeakSet<Element>();

    constructor() {
        afterRenderEffect(() => {
            if (!this.primitive.shown()) return;
            const view = this.container.get(0) as {
                rootNodes?: unknown[];
            } | null;
            const element = view?.rootNodes?.find(
                (node): node is HTMLElement => node instanceof HTMLElement,
            );
            if (!element || this.styled.has(element)) return;
            this.styled.add(element);
            for (const [name, value] of Object.entries(ERROR_ATTRIBUTES))
                element.setAttribute(name, value);
            element.className = cn(
                TEXT_ERROR,
                field.error(),
                element.getAttribute("class") ?? "",
            );
        });
    }
}

/** Field's directives, for a component's `imports`. */
export const FIELD = [
    FieldRoot,
    FieldChoiceRoot,
    FieldLabel,
    FieldRow,
    FieldBody,
    FieldInset,
    FieldAddon,
    FieldDescription,
    FieldError,
] as const;
