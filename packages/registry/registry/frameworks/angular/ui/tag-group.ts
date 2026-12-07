import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    TagGroupLabel as TagGroupLabelPrimitive,
    TagGroupList as TagGroupListPrimitive,
    TagGroupRemoveButton as TagGroupRemoveButtonPrimitive,
    TagGroupRoot as TagGroupRootPrimitive,
    TagGroupTagCell as TagGroupTagCellPrimitive,
    TagGroupTag as TagGroupTagPrimitive,
} from "@fragiola/primitives-angular/tag-group";
import { LucideX } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { chip } from "#/families/chip";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// TagGroup — a focusable group of tags that stays on the page, in Angular
// (React's: ui/tag-group.tsx, which lists the keys and the parts).
// Primitives-backed: Fragiola Primitives' TagGroup on every base. The look
// is the `chip` family's: a tag is the chip a Combobox and a Tags Input
// show, and a user can select it. Each part is a directive (or, when it
// renders an icon, a component) on the consumer's own element:
//
//   <div fuiTagGroupRoot selectionMode="multiple" [(value)]="chosen" removable (remove)="drop($event.value)">
//     <span fuiTagGroupLabel>Topics</span>
//     <div fuiTagGroupList>
//       <div fuiTagGroupTag value="design">
//         <div fuiTagGroupTagCell>Design<button fuiTagGroupRemoveButton aria-label="Remove Design"></button></div>
//       </div>
//     </div>
//   </div>
//
//   <div fuiTagGroupTemplateSimple label="Status" [tags]="['Open', 'Closed']"></div>
//
// Removing is the primitive's `removable` with `(remove)` (React's
// `onRemove`). React's `TagGroup.Template.Simple` is TagGroupTemplateSimple,
// in the TAG_GROUP array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class TagGroupPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "selectionMode",
    "value",
    "defaultValue",
    "disabledKeys",
    "disabled",
    "removable",
    "loopFocus",
];

const ROOT_OUTPUTS = ["valueChange", "valueChangeDetails", "remove"];

/** The Root's look, shared by Root and Template.Simple (each composes the primitive itself). */
@Directive({ host: { "data-slot": "tag-group", "[class]": "classes()" } })
abstract class TagGroupRootPart extends TagGroupPart {
    protected readonly own = "flex flex-col gap-2";
}

/** Root — a column: the Label above the List; `[(value)]`, `removable` and the rest go to the primitive. */
@Directive({
    selector: "[fuiTagGroupRoot]",
    hostDirectives: [
        {
            directive: TagGroupRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
})
export class TagGroupRoot extends TagGroupRootPart {}

/** Label — names the List (`field.label`'s type). */
@Directive({
    selector: "[fuiTagGroupLabel]",
    hostDirectives: [{ directive: TagGroupLabelPrimitive, inputs: ["id"] }],
    host: { "data-slot": "tag-group-label", "[class]": "classes()" },
})
export class TagGroupLabel extends TagGroupPart {
    protected readonly own = cn(field.label(), "text-sm");
}

/** List — the `grid`, a wrapping row of tags (`chip.group`). */
@Directive({
    selector: "[fuiTagGroupList]",
    hostDirectives: [TagGroupListPrimitive],
    host: { "data-slot": "tag-group-list", "[class]": "classes()" },
})
export class TagGroupList extends TagGroupPart {
    protected readonly own = cn(chip.group(), foundation.focus(), "rounded-md");
}

/**
 * Tag — one tag (`chip.tag`). The primitive marks the chosen tag
 * `data-selected`; the foundation's `checked` reads `data-checked`, so the
 * tag binds it from its state.
 */
@Directive({
    selector: "[fuiTagGroupTag]",
    hostDirectives: [
        { directive: TagGroupTagPrimitive, inputs: ["value", "disabled"] },
    ],
    host: {
        "data-slot": "tag-group-tag",
        "[attr.data-checked]": "tag.state().selected ? '' : null",
        "[class]": "classes()",
    },
})
export class TagGroupTag extends TagGroupPart {
    protected readonly tag = inject(TagGroupTagPrimitive);
    protected readonly own = chip.tag();
}

/** TagCell — the tag's one `gridcell`: its content and RemoveButton in a row. */
@Directive({
    selector: "[fuiTagGroupTagCell]",
    hostDirectives: [TagGroupTagCellPrimitive],
    host: { "data-slot": "tag-group-tag-cell", "[class]": "classes()" },
})
export class TagGroupTagCell extends TagGroupPart {
    protected readonly own = "inline-flex min-w-0 items-center gap-1";
}

/** RemoveButton — a ghost square Clickable (`chip.remove`), an × unless given content; name it. */
@Component({
    selector: "[fuiTagGroupRemoveButton]",
    imports: [LucideX],
    hostDirectives: [TagGroupRemoveButtonPrimitive],
    host: { "data-slot": "tag-group-remove-button", "[class]": "classes()" },
    template: `<ng-content><svg lucideX class="size-icon-xs"></svg></ng-content>`,
})
export class TagGroupRemoveButton extends TagGroupPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "xs" }),
        chip.remove(),
    );
}

/** An entry of Template.Simple's `tags`: a string, or a value with its label. */
type TagEntry = string | { value: string; label: string };

/**
 * Template.Simple — the common tag group: a Label (when `label` is given),
 * then a tag per entry of `tags`, each with a RemoveButton ("Remove
 * <label>") when `removable`. A component on the consumer's element, which
 * is the Root (its look and its primitive): every Root input and output is
 * forwarded, the `class` to the root; without a `label`, `aria-label` or
 * `aria-labelledby` names the List, and leaves the root.
 */
@Component({
    selector: "[fuiTagGroupTemplateSimple]",
    imports: [
        TagGroupLabel,
        TagGroupList,
        TagGroupTag,
        TagGroupTagCell,
        TagGroupRemoveButton,
    ],
    hostDirectives: [
        {
            directive: TagGroupRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    template: `
        @if (label()) {
            <span fuiTagGroupLabel>{{ label() }}</span>
        }
        <div fuiTagGroupList [attr.aria-label]="ariaLabel() ?? null" [attr.aria-labelledby]="ariaLabelledby() ?? null">
            @for (entry of entries(); track entry.value) {
                <div fuiTagGroupTag [value]="entry.value">
                    <div fuiTagGroupTagCell
                        >{{ entry.label
                        }}@if (root.removable()) {<button fuiTagGroupRemoveButton [attr.aria-label]="'Remove ' + entry.label"></button>}</div
                    >
                </div>
            }
        </div>
    `,
})
export class TagGroupTemplateSimple extends TagGroupRootPart {
    readonly tags = input.required<readonly TagEntry[]>();
    readonly label = input<string>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly ariaLabelledby = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    protected readonly root = inject(TagGroupRootPrimitive);
    protected readonly entries = computed(() =>
        this.tags().map((entry) =>
            typeof entry === "string" ? { value: entry, label: entry } : entry,
        ),
    );
}

/** TagGroup's directives and components, for a component's `imports`. */
export const TAG_GROUP = [
    TagGroupRoot,
    TagGroupLabel,
    TagGroupList,
    TagGroupTag,
    TagGroupTagCell,
    TagGroupRemoveButton,
    TagGroupTemplateSimple,
] as const;
