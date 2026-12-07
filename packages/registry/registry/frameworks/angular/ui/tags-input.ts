import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    TagsInputClearTrigger as TagsInputClearTriggerPrimitive,
    TagsInputControl as TagsInputControlPrimitive,
    TagsInputInput as TagsInputInputPrimitive,
    TagsInputRoot as TagsInputRootPrimitive,
    TagsInputTagInput as TagsInputTagInputPrimitive,
    TagsInputTag as TagsInputTagPrimitive,
    TagsInputTagRemove as TagsInputTagRemovePrimitive,
    TagsInputTagText as TagsInputTagTextPrimitive,
} from "@fragiola/primitives-angular/tags-input";
import { LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { chip } from "#/families/chip";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// TagsInput — a text input that turns what is typed into tags, in Angular
// (React's: ui/tags-input.tsx, which lists the keys and the parts).
// Primitives-backed: Fragiola Primitives' TagsInput on every base. The look
// composes `field` and `chip`: a tag is the same chip as a Combobox's. Each
// part is a directive (or, when it renders an icon, a component) on the
// consumer's own element. React's Root takes a function of `{ value }` as
// children; here the tags are the Root's `tags()`, through its exportAs:
//
//   <div fuiTagsInputRoot #tags="fuiTagsInputRoot" [(value)]="emails">
//     <div fuiTagsInputControl>
//       @for (tag of tags.tags(); track $index) {
//         <div fuiTagsInputTag [index]="$index">
//           <span fuiTagsInputTagText>{{ tag }}</span>
//           <button fuiTagsInputTagRemove [attr.aria-label]="'Remove ' + tag"></button>
//         </div>
//       }
//       <input fuiTagsInputInput aria-labelledby="emails-label" />
//     </div>
//     <button fuiTagsInputClearTrigger aria-label="Clear"></button>
//   </div>
//
//   <div fuiTagsInputTemplateSimple aria-labelledby="keywords-label" [defaultValue]="…" editable></div>
//
// React's `TagsInput.Template.Simple` is TagsInputTemplateSimple, in the
// TAGS_INPUT array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class TagsInputPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "value",
    "defaultValue",
    "inputValue",
    "defaultInputValue",
    "delimiter",
    "max",
    "allowDuplicates",
    "validate",
    "blurBehavior",
    "editable",
    "disabled",
    "name",
    "required",
];

const ROOT_OUTPUTS = [
    "valueChange",
    "valueChangeDetails",
    "inputValueChange",
    "inputValueChangeDetails",
    "valueInvalid",
];

/** The Root's look and its tags, shared by Root and Template.Simple (each composes the primitive itself). */
@Directive({ host: { "data-slot": "tags-input", "[class]": "classes()" } })
abstract class TagsInputRootPart extends TagsInputPart {
    protected readonly root = inject(TagsInputRootPrimitive);
    /** The tags, in order: one Tag per entry. */
    readonly tags = this.root.tags;
    protected readonly own = cn(
        field.row(),
        foundation.disabled(),
        "items-center",
    );
}

/** Root — the box itself (`field.row`); `[(value)]` and the rest go to the primitive. */
@Directive({
    selector: "[fuiTagsInputRoot]",
    exportAs: "fuiTagsInputRoot",
    hostDirectives: [
        {
            directive: TagsInputRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
})
export class TagsInputRoot extends TagsInputRootPart {}

/** Control — the control's area (`field.body`), a wrapping row of the tags then the Input. */
@Directive({
    selector: "[fuiTagsInputControl]",
    hostDirectives: [TagsInputControlPrimitive],
    host: { "data-slot": "tags-input-control", "[class]": "classes()" },
})
export class TagsInputControl extends TagsInputPart {
    protected readonly own = cn(
        field.body(),
        chip.group(),
        "cursor-text px-1.5 py-1",
    );
}

/** Input — the bare control (`field.control`), filling the rest of the line; name it. */
@Directive({
    selector: "[fuiTagsInputInput]",
    hostDirectives: [TagsInputInputPrimitive],
    host: { "data-slot": "tags-input-input", "[class]": "classes()" },
})
export class TagsInputInput extends TagsInputPart {
    protected readonly own = cn(
        field.control(),
        "w-auto min-w-20 flex-1 px-1.5 py-1",
    );
}

/** Tag — one chip (`chip.item`), at its `index`; it takes the focus. */
@Directive({
    selector: "[fuiTagsInputTag]",
    hostDirectives: [{ directive: TagsInputTagPrimitive, inputs: ["index"] }],
    host: { "data-slot": "tags-input-tag", "[class]": "classes()" },
})
export class TagsInputTag extends TagsInputPart {
    protected readonly own = chip.item();
}

/** TagText — its text, truncated. */
@Directive({
    selector: "[fuiTagsInputTagText]",
    hostDirectives: [TagsInputTagTextPrimitive],
    host: { "data-slot": "tags-input-tag-text", "[class]": "classes()" },
})
export class TagsInputTagText extends TagsInputPart {
    protected readonly own = "truncate";
}

/** TagRemove — a ghost square Clickable (`chip.remove`), an × unless given content; name it. */
@Component({
    selector: "[fuiTagsInputTagRemove]",
    imports: [LucideX],
    hostDirectives: [TagsInputTagRemovePrimitive],
    host: { "data-slot": "tags-input-tag-remove", "[class]": "classes()" },
    template: `<ng-content><svg lucideX class="size-icon-xs"></svg></ng-content>`,
})
export class TagsInputTagRemove extends TagsInputPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "xs" }),
        chip.remove(),
    );
}

/** TagInput — the in-place edit (`chip.input`), shown while editing. */
@Directive({
    selector: "[fuiTagsInputTagInput]",
    hostDirectives: [TagsInputTagInputPrimitive],
    host: { "data-slot": "tags-input-tag-input", "[class]": "classes()" },
})
export class TagsInputTagInput extends TagsInputPart {
    protected readonly own = chip.input();
}

/** ClearTrigger — a small ghost Clickable, hidden while there is nothing to clear; an × unless given content. */
@Component({
    selector: "[fuiTagsInputClearTrigger]",
    imports: [LucideX],
    hostDirectives: [TagsInputClearTriggerPrimitive],
    host: { "data-slot": "tags-input-clear-trigger", "[class]": "classes()" },
    template: `<ng-content><svg lucideX></svg></ng-content>`,
})
export class TagsInputClearTrigger extends TagsInputPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        "me-0.5 shrink-0 text-palette-accent/85",
    );
}

/**
 * Template.Simple — the common tags input: every tag with its remove
 * button ("Remove <tag>"), and its in-place edit with `editable`, then the
 * Input and a ClearTrigger ("Clear tags"). A component on the consumer's
 * element, which is the Root (its look and its primitive): every Root
 * input and output is forwarded, the `class` to the box; `placeholder`,
 * `id`, `aria-label` and `aria-labelledby` go to the Input, and leave the
 * root.
 */
@Component({
    selector: "[fuiTagsInputTemplateSimple]",
    imports: [
        TagsInputControl,
        TagsInputTag,
        TagsInputTagText,
        TagsInputTagRemove,
        TagsInputTagInput,
        TagsInputInput,
        TagsInputClearTrigger,
    ],
    hostDirectives: [
        {
            directive: TagsInputRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.placeholder]": "null",
    },
    template: `
        <div fuiTagsInputControl>
            @for (tag of tags(); track $index) {
                <div fuiTagsInputTag [index]="$index">
                    <span fuiTagsInputTagText>{{ tag }}</span>
                    <button fuiTagsInputTagRemove [attr.aria-label]="'Remove ' + tag"></button>
                    @if (root.editable()) {
                        <input fuiTagsInputTagInput aria-label="Edit tag" />
                    }
                </div>
            }
            <input
                fuiTagsInputInput
                [attr.id]="id() ?? null"
                [attr.aria-label]="ariaLabel() ?? null"
                [attr.aria-labelledby]="ariaLabelledby() ?? null"
                [attr.placeholder]="placeholder() ?? null"
            />
        </div>
        <button fuiTagsInputClearTrigger aria-label="Clear tags"></button>
    `,
})
export class TagsInputTemplateSimple extends TagsInputRootPart {
    readonly placeholder = input<string>();
    readonly id = input<string>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
}

/** TagsInput's directives and components, for a component's `imports`. */
export const TAGS_INPUT = [
    TagsInputRoot,
    TagsInputControl,
    TagsInputInput,
    TagsInputTag,
    TagsInputTagText,
    TagsInputTagRemove,
    TagsInputTagInput,
    TagsInputClearTrigger,
    TagsInputTemplateSimple,
] as const;
