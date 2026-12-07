import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    forwardRef,
    inject,
    input,
    model,
} from "@angular/core";
import {
    type CascadeItem,
    CascadeSelectItemIndicator,
    CascadeSelectItem as CascadeSelectItemPrimitive,
    CascadeSelectLevel as CascadeSelectLevelPrimitive,
    CascadeSelectPopup,
    CascadeSelectPortal,
    CascadeSelectPositioner,
    CascadeSelectRoot as CascadeSelectRootPrimitive,
    CascadeSelectTrigger as CascadeSelectTriggerPrimitive,
    CascadeSelectValue as CascadeSelectValuePrimitive,
} from "@fragiola/primitives-angular/cascade-select";
import {
    LucideCheck,
    LucideChevronDown,
    LucideChevronRight,
} from "@lucide/angular";
import { field } from "#/families/field";
import { menu } from "#/families/menu";
import {
    type ClassValue,
    MenuContentPart,
    type MenuPlacement,
} from "#/families/menu/parts";
import { popup } from "#/families/popup";
import { cn } from "#/lib/cn";

// Cascade Select — one path through a tree of options (a region, then a
// country, then a city) from a button whose popup shows one list per level,
// side by side, in Angular (React's: ui/cascade-select.tsx). The focus stays
// on the trigger (the APG select-only combobox); Up and Down move in a
// level, Right (Left in RTL) and Enter open a parent's level, Left goes
// back, and choosing a leaf closes. It submits the path in a form (`name`,
// joined by `valueSeparator`).
//
// Primitives-backed: Fragiola Primitives' Cascade Select on every base. It
// is Select's recombination, field + popup + menu: Trigger a field row
// (`field.row`) with the chevron; Content the floating box
// (`popup.content`), its levels side by side; Level one list per depth, a
// `line` rule between them (logical); Item `menu.selectableItem`, the chosen
// path (`data-selected`) and an open parent (`data-expanded`) lit, a parent
// with a chevron at the inline end (mirrored in RTL), a chosen leaf with the
// check. A Level's entries are its `items()` (through `exportAs`, React's
// function child).
//
//   <ng-container fuiCascadeSelectRoot [items]="destinations" [(value)]="path">
//     <button fuiCascadeSelectTrigger aria-labelledby="destination-label">
//       <span fuiCascadeSelectValue placeholder="Choose a city" separator=" / "></span>
//     </button>
//     <ng-template fuiCascadeSelectContent>
//       @for (depth of [0, 1, 2]; track depth) {
//         <div fuiCascadeSelectLevel [depth]="depth" #level="fuiCascadeSelectLevel">
//           @for (entry of level.items(); track entry.value) {
//             <div fuiCascadeSelectItem [value]="entry.value">{{ entry.label }}</div>
//           }
//         </div>
//       }
//     </ng-template>
//   </ng-container>
//
// `fuiCascadeSelectTemplateSimple` is the common select: every level of the
// tree, an Item per entry.

export type { CascadeItem };

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class CascadeSelectPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "open",
    "defaultOpen",
    "items",
    "value",
    "defaultValue",
    "changeOnSelect",
    "name",
    "required",
    "disabled",
    "valueSeparator",
];
const ROOT_OUTPUTS = [
    "openChange",
    "openChangeDetails",
    "openChangeComplete",
    "valueChange",
    "valueChangeDetails",
];

/** Root — holds the tree (`items`) and the chosen path (`[(value)]`). It renders no element. */
@Directive({
    selector: "[fuiCascadeSelectRoot]",
    hostDirectives: [
        {
            directive: CascadeSelectRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
})
export class CascadeSelectRoot {}

/** Trigger — the consumer's button: a field row with the chevron at its end. */
@Component({
    selector: "[fuiCascadeSelectTrigger]",
    imports: [LucideChevronDown],
    hostDirectives: [CascadeSelectTriggerPrimitive],
    host: { "data-slot": "cascade-select-trigger" },
    template: `<ng-content /><svg lucideChevronDown [class]="chevron"></svg>`,
})
export class CascadeSelectTrigger extends CascadeSelectPart {
    protected readonly own = cn(
        field.row(),
        "field-control flex-row items-center justify-between gap-2 px-3 py-2",
    );
    protected readonly chevron = "size-icon shrink-0 text-palette-accent/85";
}

/** Value — the chosen path's last label (or the whole path joined by `separator`), or the `placeholder`. */
@Directive({
    selector: "[fuiCascadeSelectValue]",
    hostDirectives: [
        {
            directive: CascadeSelectValuePrimitive,
            inputs: ["placeholder", "separator"],
        },
    ],
    host: { "data-slot": "cascade-select-value" },
})
export class CascadeSelectValue extends CascadeSelectPart {
    protected readonly own =
        "truncate text-sm text-palette-accent data-placeholder:text-palette-accent/85";
}

/** The portal, positioner and popup of a Content. */
@Component({
    selector: "fui-cascade-select-frame",
    imports: [
        CascadeSelectPortal,
        CascadeSelectPositioner,
        CascadeSelectPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *cascadeSelectPortal><div cascadeSelectPositioner [class]="positioner" [collisionPadding]="content.collisionPadding" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset"><div cascadeSelectPopup [attr.data-slot]="content.marks['data-slot']" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class CascadeSelectFrame {
    protected readonly content = inject(MenuContentPart);
    protected readonly positioner = "isolate z-50 outline-none";
}

/** Content — the floating box (`popup.content`), its levels side by side; below the trigger, 4px away. */
@Directive({
    selector: "[fuiCascadeSelectContent]",
    providers: [
        {
            provide: MenuContentPart,
            useExisting: forwardRef(() => CascadeSelectContent),
        },
    ],
})
export class CascadeSelectContent extends MenuContentPart {
    protected override readonly defaults: MenuPlacement = {
        align: "start",
        alignOffset: 0,
        side: "bottom",
        sideOffset: 4,
    };
    override readonly marks = { "data-slot": "cascade-select-content" };
    override readonly classes = computed(() =>
        cn(
            popup.content(),
            "flex w-auto overflow-x-auto p-0",

            this.userClass(),
        ),
    );
    protected readonly frame = CascadeSelectFrame;
}

/**
 * Level — the list of one depth (`depth`), a `line` rule before every level
 * but the first. `items()` are its entries while it is open
 * (`#level="fuiCascadeSelectLevel"`).
 */
@Directive({
    selector: "[fuiCascadeSelectLevel]",
    exportAs: "fuiCascadeSelectLevel",
    hostDirectives: [
        { directive: CascadeSelectLevelPrimitive, inputs: ["depth"] },
    ],
    host: { "data-slot": "cascade-select-level" },
})
export class CascadeSelectLevel extends CascadeSelectPart {
    readonly #level = inject(CascadeSelectLevelPrimitive);
    protected readonly own =
        "flex max-h-72 min-w-40 flex-col gap-px overflow-y-auto p-2 not-first:border-s not-first:border-palette-line";
    /** The level's entries while it is open, else none. */
    readonly items = computed(() => this.#level.items());
}

/**
 * Item — an option (`menu.selectableItem`): an open parent lit as a
 * submenu's trigger, a parent's chevron at the inline end, a chosen leaf's
 * check.
 */
@Component({
    selector: "[fuiCascadeSelectItem]",
    imports: [CascadeSelectItemIndicator, LucideCheck, LucideChevronRight],
    hostDirectives: [
        { directive: CascadeSelectItemPrimitive, inputs: ["value"] },
    ],
    host: { "data-slot": "cascade-select-item" },
    template: `<span *cascadeSelectItemIndicator data-slot="cascade-select-item-indicator" [class]="indicator"><svg lucideCheck></svg></span><ng-content /><svg lucideChevronRight aria-hidden="true" [class]="chevron"></svg>`,
})
export class CascadeSelectItem extends CascadeSelectPart {
    protected readonly own = cn(
        menu.selectableItem(),
        "data-expanded:bg-palette-soft data-expanded:text-palette-contrast",
    );
    protected readonly indicator = cn(
        menu.itemIndicator(),
        "in-data-has-children:hidden",
    );
    protected readonly chevron =
        "absolute inset-e-2 hidden text-palette-accent/85 in-data-has-children:block rtl:rotate-180";
}

function depthOf(items: readonly CascadeItem[]): number {
    let depth = 0;
    for (const item of items) {
        if (item.children?.length) {
            depth = Math.max(depth, depthOf(item.children));
        }
    }
    return depth + 1;
}

/**
 * Template.Simple — the common cascade select: the trigger, and a level per
 * depth of the tree. The consumer's element only holds it
 * (its display is contents); `class` and `aria-labelledby` go to the trigger,
 * the rest to the Root.
 *
 *   <div fuiCascadeSelectTemplateSimple [items]="destinations" [(value)]="path"
 *        name="destination" placeholder="Choose a city" separator=" / "
 *        aria-labelledby="destination-label"></div>
 */
@Component({
    selector: "[fuiCascadeSelectTemplateSimple]",
    imports: [
        CascadeSelectRoot,
        CascadeSelectTrigger,
        CascadeSelectValue,
        CascadeSelectContent,
        CascadeSelectLevel,
        CascadeSelectItem,
    ],
    host: {
        class: "contents",
        "[attr.aria-labelledby]": "null",
    },
    template: `
        <ng-container
            fuiCascadeSelectRoot
            [items]="items()"
            [value]="value()"
            (valueChange)="value.set($event)"
            [defaultValue]="defaultValue()"
            [name]="name()"
            [required]="required()"
            [disabled]="disabled()"
            [changeOnSelect]="changeOnSelect()"
            [valueSeparator]="valueSeparator()"
        >
            <button fuiCascadeSelectTrigger [class]="userClass()" [attr.aria-labelledby]="labelledBy() ?? null">
                <span fuiCascadeSelectValue [placeholder]="placeholder()" [separator]="separator()"></span>
            </button>
            <ng-template fuiCascadeSelectContent>
                @for (depth of levels(); track depth) {
                    <div fuiCascadeSelectLevel [depth]="depth" #level="fuiCascadeSelectLevel">
                        @for (entry of level.items(); track entry.value) {
                            <div fuiCascadeSelectItem [value]="entry.value">{{ entry.label }}</div>
                        }
                    </div>
                }
            </ng-template>
        </ng-container>
    `,
})
export class CascadeSelectTemplateSimple {
    readonly items = input.required<readonly CascadeItem[]>();
    /** The chosen path (`[(value)]`); unbound, the Root holds it. */
    readonly value = model<readonly string[] | undefined>(undefined);
    readonly defaultValue = input<readonly string[]>([]);
    readonly name = input<string>();
    readonly required = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly changeOnSelect = input(false, { transform: booleanAttribute });
    readonly valueSeparator = input("/");
    readonly placeholder = input("");
    /** Shows the whole path joined by it, instead of the last label. */
    readonly separator = input<string>();
    /** The trigger's classes. */
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** Names the trigger. */
    readonly labelledBy = input<string | undefined>(undefined, {
        alias: "aria-labelledby",
    });
    protected readonly levels = computed(() =>
        Array.from({ length: depthOf(this.items()) }, (_, depth) => depth),
    );
}

/** Cascade Select's directives and components, for a component's `imports`. */
export const CASCADE_SELECT = [
    CascadeSelectRoot,
    CascadeSelectTrigger,
    CascadeSelectValue,
    CascadeSelectContent,
    CascadeSelectLevel,
    CascadeSelectItem,
    CascadeSelectTemplateSimple,
] as const;
