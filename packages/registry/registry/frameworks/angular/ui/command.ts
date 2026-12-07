import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    Directive,
    input,
    TemplateRef,
} from "@angular/core";
import {
    CommandEmpty as CommandEmptyPrimitive,
    CommandGroupLabel as CommandGroupLabelPrimitive,
    CommandGroup as CommandGroupPrimitive,
    CommandInput as CommandInputPrimitive,
    CommandItem as CommandItemPrimitive,
    CommandList as CommandListPrimitive,
    CommandLoading as CommandLoadingPrimitive,
    CommandRoot as CommandRootPrimitive,
    CommandSeparator as CommandSeparatorPrimitive,
} from "@fragiola/primitives-angular/command";
import {
    LucideDynamicIcon,
    type LucideIcon,
    LucideSearch,
} from "@lucide/angular";
import { foundation } from "#/families/foundation";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Command — a command palette, in Angular (React's: ui/command.tsx): a text
// field that filters a list of actions, always shown, and runs the
// highlighted one with Enter or a press (the APG combobox with its list
// always displayed). The focus stays in the Input; the arrows, Home and End
// move the highlight; typing highlights the best match; Backspace on an
// empty Input goes back a page (`pages`).
//
// Primitives-backed: Fragiola Primitives' Command on every base. It
// composes what exists: Root a panel (`foundation.panel`), a column that
// clips; Input the search row (a glass, then the input with no body of its
// own, over a `line` rule; the palette's focus is the highlighted item, so
// the input draws no ring); List the option list, scrolling under the
// input; Item `menu.item` (`(itemSelect)` runs it), Shortcut
// `menu.shortcut`; GroupLabel `menu.label`; Separator `menu.separator`;
// Empty and Loading the live regions in secondary text.
//
// Input renders its row: the consumer's element is the row, and the input
// inside it takes `placeholder`, `aria-label`, `aria-labelledby` and
// `class` (as React passes its props to the input).
//
//   <div fuiCommandRoot>
//     <div fuiCommandInput aria-label="Command" placeholder="Type a command or search…"></div>
//     <div fuiCommandList>
//       <div fuiCommandGroup>
//         <div fuiCommandGroupLabel>Navigation</div>
//         <div fuiCommandItem value="Go to Inbox" (itemSelect)="run($event.value)">
//           <svg lucideFileText></svg><span>Go to Inbox</span>
//           <kbd fuiCommandShortcut>G I</kbd>
//         </div>
//       </div>
//     </div>
//     <div fuiCommandEmpty>No results found.</div>
//   </div>
//
// The palette in a dialog is a composition, not a part: a `fuiDialogContent`
// holding a `fuiCommandRoot` (the Input is the dialog's first tabbable, so
// it takes the focus). `fuiCommandTemplateSimple` is the common palette.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class CommandPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — a panel, a column that clips: the text (`[(inputValue)]`), `filter`, `pages`, `loading`. */
@Directive({
    selector: "[fuiCommandRoot]",
    hostDirectives: [
        {
            directive: CommandRootPrimitive,
            inputs: [
                "inputValue",
                "defaultInputValue",
                "filter",
                "pages",
                "defaultPages",
                "loading",
                "loopFocus",
            ],
            outputs: [
                "inputValueChange",
                "inputValueChangeDetails",
                "pagesChange",
                "pagesChangeDetails",
            ],
        },
    ],
    host: { "data-slot": "command" },
})
export class CommandRoot extends CommandPart {
    protected readonly own = cn(
        foundation.panel(),
        "flex size-full flex-col overflow-hidden",
    );
}

/**
 * Input — the search row: a glass, then the input. The consumer's element
 * is the row; `placeholder`, `aria-label`, `aria-labelledby` and `class` go
 * to the input.
 */
@Component({
    selector: "[fuiCommandInput]",
    imports: [CommandInputPrimitive, LucideSearch],
    host: {
        "data-slot": "command-input-row",
        "[attr.class]": "row",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.placeholder]": "null",
    },
    template: `<svg lucideSearch aria-hidden="true" [class]="glass"></svg><input commandInput data-slot="command-input" [class]="classes()" [attr.placeholder]="placeholder() ?? null" [attr.aria-label]="label() ?? null" [attr.aria-labelledby]="labelledBy() ?? null" />`,
})
export class CommandInput {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly placeholder = input<string>();
    readonly label = input<string>(undefined, { alias: "aria-label" });
    readonly labelledBy = input<string>(undefined, {
        alias: "aria-labelledby",
    });
    protected readonly row =
        "flex shrink-0 items-center gap-2 border-b border-palette-line px-3";
    protected readonly glass = cn(foundation.secondary(), "size-icon shrink-0");
    protected readonly classes = computed(() =>
        cn(
            "h-11 w-full min-w-0 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85",
            this.userClass(),
        ),
    );
}

/** List — the option list, scrolling under the input. */
@Directive({
    selector: "[fuiCommandList]",
    hostDirectives: [CommandListPrimitive],
    host: { "data-slot": "command-list" },
})
export class CommandList extends CommandPart {
    protected readonly own =
        "flex max-h-80 scroll-py-2 flex-col overflow-x-hidden overflow-y-auto p-2 outline-none";
}

/** Group — a column of items, named by its GroupLabel. */
@Directive({
    selector: "[fuiCommandGroup]",
    hostDirectives: [CommandGroupPrimitive],
    host: { "data-slot": "command-group" },
})
export class CommandGroup extends CommandPart {
    protected readonly own = "flex flex-col";
}

/** GroupLabel — a group's label (`menu.label`). */
@Directive({
    selector: "[fuiCommandGroupLabel]",
    hostDirectives: [CommandGroupLabelPrimitive],
    host: { "data-slot": "command-group-label" },
})
export class CommandGroupLabel extends CommandPart {
    protected readonly own = menu.label();
}

/** Separator — a line between groups (`menu.separator`). */
@Directive({
    selector: "[fuiCommandSeparator]",
    hostDirectives: [
        { directive: CommandSeparatorPrimitive, inputs: ["forceMount"] },
    ],
    host: { "data-slot": "command-separator" },
})
export class CommandSeparator extends CommandPart {
    protected readonly own = cn(menu.separator(), "shrink-0");
}

/** Item — an action (`menu.item`, lit while highlighted); `(itemSelect)` runs it. */
@Directive({
    selector: "[fuiCommandItem]",
    hostDirectives: [
        {
            directive: CommandItemPrimitive,
            inputs: ["value", "keywords", "disabled", "forceMount"],
            outputs: ["itemSelect"],
        },
    ],
    host: { "data-slot": "command-item" },
})
export class CommandItem extends CommandPart {
    protected readonly own = cn(menu.item(), "shrink-0");
}

/** Shortcut — the keyboard hint at an item's inline end, on the consumer's `<kbd>`. */
@Directive({
    selector: "[fuiCommandShortcut]",
    host: { "data-slot": "command-shortcut" },
})
export class CommandShortcut extends CommandPart {
    protected readonly own = cn(menu.shortcut(), "font-sans");
}

const STATUS = "py-6 text-center text-sm";

/** Empty — shown while nothing matches: secondary text, centred (a live region). */
@Directive({
    selector: "[fuiCommandEmpty]",
    hostDirectives: [CommandEmptyPrimitive],
    host: { "data-slot": "command-empty" },
})
export class CommandEmpty extends CommandPart {
    protected readonly own = cn(foundation.secondary(), STATUS);
}

/** Loading — shown while the Root is `loading`: secondary text, centred (a live region). */
@Directive({
    selector: "[fuiCommandLoading]",
    hostDirectives: [CommandLoadingPrimitive],
    host: { "data-slot": "command-loading" },
})
export class CommandLoading extends CommandPart {
    protected readonly own = cn(foundation.secondary(), STATUS);
}

/** An action of `fuiCommandTemplateSimple`. */
export type CommandAction = {
    /** What the filter scores, and the action's identity. */
    value: string;
    /** What the row shows (default: the value). */
    label?: string;
    /** A Lucide icon (`LucidePlus`), or a template for any other, before the label. */
    icon?: LucideIcon | TemplateRef<unknown>;
    /** The keyboard hint at the row's end (`⌘K`). */
    shortcut?: string;
    keywords?: readonly string[];
    disabled?: boolean;
    onSelect?: (value: string) => void;
};

/** A group of `fuiCommandTemplateSimple`. */
export type CommandActionGroup = {
    label: string;
    actions: readonly CommandAction[];
};

/**
 * Template.Simple — the common palette: the input, the groups of actions,
 * the empty state. The consumer's element is the Root (its `class` too);
 * `aria-label` names the input ("Command" by default).
 *
 *   <div fuiCommandTemplateSimple [groups]="groups" class="h-auto max-w-sm"></div>
 */
@Component({
    selector: "[fuiCommandTemplateSimple]",
    imports: [
        CommandInput,
        CommandList,
        CommandGroup,
        CommandGroupLabel,
        CommandSeparator,
        CommandItem,
        CommandShortcut,
        CommandEmpty,
        LucideDynamicIcon,
        NgTemplateOutlet,
    ],
    hostDirectives: [{ directive: CommandRoot, inputs: ["class"] }],
    host: { "[attr.aria-label]": "null" },
    template: `
        <div fuiCommandInput [placeholder]="placeholder()" [aria-label]="label()"></div>
        <div fuiCommandList>
            @for (group of groups(); track group.label; let i = $index) {
                @if (i > 0) {
                    <div fuiCommandSeparator></div>
                }
                <div fuiCommandGroup>
                    <div fuiCommandGroupLabel>{{ group.label }}</div>
                    @for (action of group.actions; track action.value) {
                        <div
                            fuiCommandItem
                            [value]="action.value"
                            [keywords]="action.keywords ?? []"
                            [disabled]="action.disabled"
                            (itemSelect)="action.onSelect?.($event.value)"
                        >
                            @if (templateOf(action.icon); as template) {
                                <ng-container [ngTemplateOutlet]="template" />
                            } @else if (action.icon) {
                                <svg [lucideIcon]="iconOf(action.icon)"></svg>
                            }
                            <span>{{ action.label ?? action.value }}</span>
                            @if (action.shortcut) {
                                <kbd fuiCommandShortcut>{{ action.shortcut }}</kbd>
                            }
                        </div>
                    }
                </div>
            }
        </div>
        <div fuiCommandEmpty>{{ empty() }}</div>
    `,
})
export class CommandTemplateSimple {
    readonly groups = input.required<readonly CommandActionGroup[]>();
    readonly placeholder = input("Type a command or search…");
    readonly empty = input("No results found.");
    /** Names the input (default "Command"). */
    readonly label = input("Command", { alias: "aria-label" });

    protected templateOf(
        icon: CommandAction["icon"],
    ): TemplateRef<unknown> | null {
        return icon instanceof TemplateRef ? icon : null;
    }

    protected iconOf(icon: CommandAction["icon"]): LucideIcon | null {
        return icon && !(icon instanceof TemplateRef) ? icon : null;
    }
}

/** Command's directives and components, for a component's `imports`. */
export const COMMAND = [
    CommandRoot,
    CommandInput,
    CommandList,
    CommandGroup,
    CommandGroupLabel,
    CommandSeparator,
    CommandItem,
    CommandShortcut,
    CommandEmpty,
    CommandLoading,
    CommandTemplateSimple,
] as const;
