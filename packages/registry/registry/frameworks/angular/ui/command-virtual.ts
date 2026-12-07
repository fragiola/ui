import { computed, Directive, inject, input } from "@angular/core";
import {
    type CommandEntry,
    CommandVirtualList as CommandVirtualListPrimitive,
    CommandVirtualRow as CommandVirtualRowPrimitive,
} from "@fragiola/primitives-angular/command-virtual";
import { cn } from "#/lib/cn";
import {
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandLoading,
    CommandRoot,
    CommandSeparator,
    CommandShortcut,
} from "#/ui/command";

// Command Virtual — a Command palette over thousands of actions that renders
// only the matching ones in view, in Angular (React's:
// ui/command-virtual.tsx): the List filters `items` (`{ value, keywords?,
// disabled? }` and anything of the app's) with the Root's text, and renders
// its rows (`rows()`, through `exportAs`), each a `fuiCommandItem` that
// Fragiola Primitives' row directive marks (`[fuiCommandVirtualRow]`: its
// place in the set, `data-index`, its room as margins). The highlighted
// action, its neighbours, the best match and the ends stay rendered, so the
// keys behave as with every action rendered.
//
// Primitives-backed, like Command, and its twin: every part but the List is
// Command's (the Item stays Command's: an Angular item takes its row through
// the row directive, where React's List marks the element its function
// returns), and the List has Command's List classes (a virtual list is
// flat: no groups). It scrolls itself (`max-h-80`).
//
//   <div fuiCommandRoot class="h-auto max-w-md">
//     <div fuiCommandInput aria-label="Go to file" placeholder="Go to file…"></div>
//     <div fuiCommandVirtualList #list="fuiCommandVirtualList" [items]="files">
//       @for (row of list.rows(); track row.index) {
//         <div fuiCommandItem [fuiCommandVirtualRow]="row" [value]="row.item.value">…</div>
//       }
//     </div>
//     <div fuiCommandEmpty>No file found.</div>
//   </div>

export type { CommandEntry };

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const LIST =
    "flex max-h-80 scroll-py-2 flex-col overflow-x-hidden overflow-y-auto p-2 outline-none";

/**
 * List — the virtual option list over `items`, scrolling under the input:
 * `rows()` are the matches' rows to render
 * (`#list="fuiCommandVirtualList"`). `itemSize`, `measure`, `overscan`,
 * `loading` and `(loadMore)` are the primitive's.
 */
@Directive({
    selector: "[fuiCommandVirtualList]",
    exportAs: "fuiCommandVirtualList",
    hostDirectives: [
        {
            directive: CommandVirtualListPrimitive,
            inputs: ["items", "itemSize", "measure", "overscan", "loading"],
            outputs: ["loadMore"],
        },
    ],
    host: { "data-slot": "command-list", "[class]": "classes()" },
})
export class CommandVirtualList {
    readonly #list = inject(CommandVirtualListPrimitive);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => cn(LIST, this.userClass()));
    /** The rows to render: `@for (row of list.rows(); track row.index)`. */
    readonly rows = () => this.#list.rows();
}

/** Row — binds a `fuiCommandItem` to its row: Fragiola Primitives marks it. */
@Directive({
    selector: "[fuiCommandVirtualRow]",
    hostDirectives: [
        {
            directive: CommandVirtualRowPrimitive,
            inputs: ["commandVirtualRow: fuiCommandVirtualRow"],
        },
    ],
})
export class CommandVirtualRow {}

/** Command Virtual's directives and components (Command's but its List and template), for a component's `imports`. */
export const COMMAND_VIRTUAL = [
    CommandRoot,
    CommandInput,
    CommandGroup,
    CommandGroupLabel,
    CommandSeparator,
    CommandItem,
    CommandShortcut,
    CommandEmpty,
    CommandLoading,
    CommandVirtualList,
    CommandVirtualRow,
] as const;
