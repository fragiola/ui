import { existsSync } from "node:fs";
import path from "node:path";

// The frameworks: the registry's second dimension, beside the bases
// (bases.ts, docs/architecture.md §5 "Frameworks"). React is the default
// framework, served at `r/` with its bases (`r/<base>/`); every other
// framework is served at `r/<framework>/`, with the same item names and
// registryDependencies, and only on Fragiola Primitives (fragiola/www
// CONTRACT.md v1.10 §7: the bases are the first framework's).
//
// A framework's own files live at `registry/frameworks/<framework>/<its
// logical path>` (`registry/frameworks/vue/ui/card/card-root.vue`). What has
// no framework in it stays shared at `registry/<its path>`: the families, the
// styles and palettes, `lib/cn.ts`, `lib/colour`, `lib/get-token`, the icon
// sizes. A framework's items are listed in its own manifest,
// `registry/frameworks/<framework>/registry.json`; an item it has not ported
// yet is on its pending list (frameworks-pending.ts), which only shrinks.
// tests/frameworks.test.ts holds the parity.
//
// Runs with Node's own type stripping (the build, the smoke): erasable
// syntax only.

export type Framework = {
    /** The framework's name: its folder under registry/frameworks/ and its registry path. */
    name: string;
    title: string;
    /** The default framework is served at the registry's root (`r/`), with its bases. */
    default?: true;
    /**
     * The Fragiola Primitives package of the framework (`@fragiola/primitives-vue@0.3.2`):
     * the build adds it to an item one of whose files imports it. The default
     * framework's comes from its bases (bases.ts).
     */
    primitives?: string;
    /**
     * The packages a file of this framework may import and a file of another
     * framework may not (the framework itself, its primitives, its icons).
     */
    packages: RegExp;
    /** The extensions of the framework's own source files. */
    extensions: string[];
};

export const FRAMEWORKS: Framework[] = [
    {
        name: "react",
        title: "React",
        default: true,
        packages:
            /^(?:react|react-dom|@base-ui\/react|@fragiola\/primitives-react|lucide-react|echarts-for-react|@fragiola\/[\w-]+-react)(?:\/|$)/,
        extensions: [".tsx", ".ts"],
    },
    {
        name: "vue",
        title: "Vue",
        primitives: "@fragiola/primitives-vue@0.3.2",
        packages:
            /^(?:vue|vue-echarts|@fragiola\/primitives-vue|@lucide\/vue|@fragiola\/[\w-]+-vue)(?:\/|$)/,
        extensions: [".vue", ".ts"],
    },
    {
        name: "angular",
        title: "Angular",
        primitives: "@fragiola/primitives-angular@0.3.2",
        packages:
            /^(?:@angular\/[\w-]+|rxjs|ngx-echarts|@fragiola\/primitives-angular|@lucide\/angular|@fragiola\/[\w-]+-angular)(?:\/|$)/,
        extensions: [".ts"],
    },
];

export const DEFAULT_FRAMEWORK: Framework = FRAMEWORKS.find(
    (framework) => framework.default,
) as Framework;

/** The frameworks served beside the default one, each from its own tree and manifest. */
export const OTHER_FRAMEWORKS: Framework[] = FRAMEWORKS.filter(
    (framework) => !framework.default,
);

/** Where every non-default framework's sources live, relative to the registry package. */
export const FRAMEWORKS_DIR = "registry/frameworks";

export function findFramework(name: string): Framework {
    const framework = FRAMEWORKS.find((candidate) => candidate.name === name);
    if (!framework) {
        throw new Error(
            `Unknown framework "${name}". Frameworks: ${FRAMEWORKS.map((f) => f.name).join(", ")}.`,
        );
    }
    return framework;
}

/** The framework selected by FRAGIOLA_FRAMEWORK, or the default one. */
export function frameworkFromEnv(
    env: Record<string, string | undefined>,
): Framework {
    const name = env.FRAGIOLA_FRAMEWORK;
    return name ? findFramework(name) : DEFAULT_FRAMEWORK;
}

/** Where a framework's output lands under the registry's output: the default at the root. */
export function frameworkOutputDir(framework: Framework): string {
    return framework.default ? "" : framework.name;
}

/** A non-default framework's manifest, relative to the registry package. */
export function frameworkManifest(framework: Framework): string {
    return path.join(FRAMEWORKS_DIR, framework.name, "registry.json");
}

/** The framework's own copy of a logical path, whether or not it exists. */
export function frameworkFilePath(
    root: string,
    framework: Framework,
    logicalPath: string,
): string {
    const rest = path.relative("registry", logicalPath);
    return path.join(root, FRAMEWORKS_DIR, framework.name, rest);
}

/**
 * A logical path (`registry/ui/card/card-root.vue`, relative to the registry
 * package) to the file a non-default framework builds from: its own copy when
 * it has one, else the shared file (which must hold no framework:
 * tests/frameworks.test.ts).
 */
export function resolveFrameworkFile(
    root: string,
    framework: Framework,
    logicalPath: string,
): string {
    const own = frameworkFilePath(root, framework, logicalPath);
    return existsSync(own) ? own : path.join(root, logicalPath);
}

/** The npm name of a dependency entry (`@fragiola/primitives-vue@0.3.2` → `@fragiola/primitives-vue`). */
export function packageOf(dependency: string): string {
    const at = dependency.indexOf("@", dependency.startsWith("@") ? 1 : 0);
    return at > 0 ? dependency.slice(0, at) : dependency;
}

// ─── Idioms ─────────────────────────────────────────────────────────────────
// A public name a framework spells differently on purpose, because its own
// idiom replaces React's (guidelines/decisions.md#np-idioms). The parity
// guard (tests/frameworks.test.ts) compares every other name; an entry here
// says which names an item's files in a framework leave out or add, and why.
// A name in neither list is a missing or an extra part.

export type FrameworkIdiom = {
    framework: string;
    item: string;
    /** React names (in the guard's terms: `Name`, `Name.Member`, Angular's `ARRAY[Class]`) the framework does not export. */
    omits?: string[];
    /** Names the framework exports that React does not. */
    adds?: string[];
    reason: string;
};

/**
 * An Angular namespace array and its classes, in the guard's terms
 * (`CALENDAR`, `CalendarRoot`, `CALENDAR[CalendarRoot]`, …): what Angular
 * exports for a React namespace the guard reads as a plain value.
 */
function angularNamespace(array: string, classes: string[]): string[] {
    return [array, ...classes, ...classes.map((name) => `${array}[${name}]`)];
}

/**
 * The names the guard expects from a React object of helpers it reads as a
 * namespace of parts (`calendarParts = { create, rootClass }` →
 * `CALENDAR_PARTS`, `CALENDAR_PARTS[calendarPartscreate]`,
 * `calendarPartscreate`, …).
 */
function reactHelpers(object: string, members: string[]): string[] {
    const array = object
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
        .toUpperCase();
    return [
        array,
        ...members.map((member) => `${object}${member}`),
        ...members.map((member) => `${array}[${object}${member}]`),
    ];
}

/** A React namespace the guard reads as a plain value: its parts come from a factory local to the file. */
const SPREAD_NAMESPACE =
    "React's namespace spreads or picks the parts of a factory its own file calls (`const parts = calendarParts.create(…)`, then `{ Root, ...parts }` or `{ Input: parts.Input }`), so the guard reads it as a plain value; Angular's is the namespace's array of directives and components, each named after its member (`Calendar.Root` → `CalendarRoot`, `Calendar.Template.Simple` → `CalendarTemplateSimple`).";

/** React's parts factory as an exported object of helpers, which Angular's ahead-of-time compilation cannot return directives from. */
const PARTS_FACTORY =
    "No function can return Angular directives (ahead-of-time compilation, a decorated class at a module's top level), so React's object of helpers around its parts factory becomes abstract part classes (each part's look and its `data-slot` from the namespace's `slot`) that each namespace's directives extend over their primitive, the templates of the parts that render markup (from the namespace's selector prefix), the primitives and inputs each part forwards, and the helpers as plain functions.";

/** The members of a day calendar's namespace (Calendar, RangeCalendar, MultipleCalendar). */
const DAY_CALENDAR_MEMBERS = [
    "Root",
    "Months",
    "Month",
    "Header",
    "Heading",
    "PrevButton",
    "NextButton",
    "Grid",
    "GridHeader",
    "HeaderCell",
    "GridBody",
    "Row",
    "Cell",
    "TemplateSimple",
];

/** The members of a month or year calendar's namespace (MonthCalendar, YearCalendar and their ranges). */
const MONTH_CALENDAR_MEMBERS = [
    "Root",
    "Header",
    "Heading",
    "PrevButton",
    "NextButton",
    "Grid",
    "GridBody",
    "Row",
    "Cell",
    "TemplateSimple",
];

/**
 * An Angular item whose one React export is a namespace the guard reads as
 * a plain value (SPREAD_NAMESPACE): React's name left out, the array and
 * its classes (`Namespace` + member) added.
 */
function spreadNamespace(
    item: string,
    namespace: string,
    members: string[],
    reason = SPREAD_NAMESPACE,
): FrameworkIdiom {
    const array = namespace
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
        .toUpperCase();
    return {
        framework: "angular",
        item,
        omits: [namespace],
        adds: angularNamespace(
            array,
            members.map((member) => `${namespace}${member}`),
        ),
        reason,
    };
}

/** Why a special item's Angular parts carry the namespace in their names. */
const SPECIAL_PARTS =
    "A special item's parts live in modules of their own in React (`ui/splitter/parts.tsx` exports `Group`, `Panel`…), reached as `Splitter.Group` through the namespace object. An Angular template has no namespace: a part is a directive whose selector the component's `imports` put in one flat scope, and two special items share part names (Group, Panel, Root, Item, Handle…), so `[fuiGroup]` from Tree and from Splitter would both match one element. Each part is named after its namespace member, as every other Angular item's (`Splitter.Group` → `SplitterGroup`, `[fuiSplitterGroup]`; `Splitter.Template.Simple` → `SplitterTemplateSimple`), and the namespace is the item's array (`SPLITTER`), so React's module-level names and its separate Template namespace have no Angular export.";

/**
 * A special item in Angular (SPECIAL_PARTS): React's module-level part
 * names and its `Template` namespace left out, the namespace's array holds
 * `<Namespace><Member>` classes and `<Namespace>TemplateSimple`.
 */
function angularSpecial(
    item: string,
    namespace: string,
    members: string[],
    extra: { omits?: string[]; adds?: string[]; reason?: string } = {},
): FrameworkIdiom {
    const array = namespace
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
        .toUpperCase();
    const classes = [...members, "TemplateSimple"].map(
        (member) => `${namespace}${member}`,
    );
    return {
        framework: "angular",
        item,
        omits: [
            ...members,
            ...[...members, "Template"].map((member) => `${array}[${member}]`),
            "Template",
            "TemplateSimple",
            "TEMPLATE",
            "TEMPLATE[TemplateSimple]",
            ...(extra.omits ?? []),
        ],
        adds: [
            ...classes,
            ...classes.map((name) => `${array}[${name}]`),
            ...(extra.adds ?? []),
        ],
        reason: extra.reason
            ? `${SPECIAL_PARTS} ${extra.reason}`
            : SPECIAL_PARTS,
    };
}

export const IDIOMS: FrameworkIdiom[] = [
    {
        framework: "vue",
        item: "base",
        omits: ["useRender"],
        adds: ["renderPart", "asProp"],
        reason: "Vue's `render` is the `as` prop and the `#render` scoped slot (decisions.md#np-idioms): a part that takes them without wrapping a primitive renders through Fragiola Primitives' renderPart, with its asProp, where React calls useRender.",
    },
    {
        framework: "vue",
        item: "primitives-backed",
        omits: ["renderMarked"],
        reason: "React's renderMarked threads a part's state into the consumer's `render` element or function. A Vue wrapper binds the attribute from the part's state in its own template (the `#default` slot's `state`, or the part's own `data-*`), with no render function to wrap.",
    },
    {
        framework: "angular",
        item: "base",
        omits: ["injectRender"],
        reason: "A part is a directive on the consumer's own element, which is Angular's `render` (decisions.md#np-idioms): there is no render hook to export.",
    },
    {
        framework: "angular",
        item: "primitives-backed",
        omits: ["PrimitivesDirection", "renderMarked"],
        reason: "Angular is served on Fragiola Primitives only, so every directive reads the one DirectionProvider, and a wrapper binds the foundation's attribute from the primitive's state on its own host, the consumer's element being the part: the bridge has nothing to do. The item stays, empty, so the items that depend on it are the same in every framework.",
    },
    {
        framework: "angular",
        item: "input",
        omits: ["Template"],
        reason: "React hangs the templates on its Input function (`Input.Template.Simple`, `Object.assign`). Angular's Input is a directive class, and a template reaches a component only through `imports`, never through a property of a class: the templates are the TEMPLATE array (TemplateSimple, `[fuiTemplateSimple]`), React's Template namespace in Angular's idiom, with nothing left for `Input.Template` to name.",
    },
    {
        framework: "angular",
        item: "menu",
        omits: ["createMenuParts", "createMenuParts()"],
        adds: [
            "MENU_INPUTS",
            "MenuStyledPart",
            "MenuInsetPart",
            "MenuItemPart",
            "MenuSelectableItemPart",
            "MenuCheckableItemPart",
            "MenuLabelPart",
            "MenuSeparatorPart",
            "MenuGroupPart",
            "MenuRadioGroupPart",
            "MenuShortcutPart",
            "MenuSubTriggerPart",
            "MenuContentPart",
            "MenuSubContentPart",
            "menuTemplates",
        ],
        reason: "Angular compiles directives ahead of time and a decorated class must sit at a module's top level, so no function can return parts: React's createMenuParts(P) is a set of abstract part classes (each part's data-slot, family member, inset and class) that dropdown-menu, context-menu and menubar extend with their own namespace's primitive in hostDirectives, the templates of the parts that render markup (menuTemplates, from the namespace's selector prefix) and the inputs each primitive forwards (MENU_INPUTS).",
    },
    {
        framework: "angular",
        item: "layer",
        omits: ["createLayerParts", "createLayerParts()"],
        adds: [
            "LayerStyledPart",
            "LayerBackdropPart",
            "LayerHeaderPart",
            "LayerBodyPart",
            "LayerFooterPart",
            "LayerTitlePart",
            "LayerDescriptionPart",
            "LayerClosePart",
            "LayerContentPart",
            "LayerPortalPart",
            "layerTemplates",
        ],
        reason: "As the menu family's: no function can return Angular directives (ahead-of-time compilation), so React's createLayerParts(P) is a set of abstract part classes that dialog and alert-dialog extend with their own namespace's primitive in hostDirectives, plus the templates of the parts that render markup (layerTemplates: the Content's popup and close affordance, the Portal's wrapper), from the namespace's selector prefix.",
    },
    {
        framework: "angular",
        item: "base",
        adds: ["TemplatePart"],
        reason: "A Content or a Portal is a directive on the consumer's <ng-template>, so its children are created when the primitive opens, as React mounts them: TemplatePart is that part's base, which creates the component rendering its markup (portal, positioner, popup) in the template's place, with the part's injector.",
    },
    {
        framework: "angular",
        item: "listbox-virtual",
        omits: ["ListboxVirtual"],
        adds: [
            "LISTBOX_VIRTUAL",
            "LISTBOX_VIRTUAL[ListboxVirtualRoot]",
            "LISTBOX_VIRTUAL[ListboxItem]",
            "LISTBOX_VIRTUAL[ListboxVirtualRow]",
            "ListboxVirtualRoot",
            "ListboxVirtualRow",
        ],
        reason: "React's ListboxVirtual namespace holds Listbox's own Item (`Item: Listbox.Item`), which the guard reads as a plain object; Angular's is the LISTBOX_VIRTUAL array of its Root, Listbox's ListboxItem, and ListboxVirtualRow: React's List function returns the item and the primitive marks it, while an Angular item is the consumer's element in an @for over the Root's rows(), bound to its row by the primitive's row directive (`[fuiListboxVirtualRow]=\"row\"`), so the Item stays Listbox's.",
    },
    {
        framework: "angular",
        item: "command-virtual",
        omits: ["CommandVirtual"],
        adds: [
            "COMMAND_VIRTUAL",
            "COMMAND_VIRTUAL[CommandRoot]",
            "COMMAND_VIRTUAL[CommandInput]",
            "COMMAND_VIRTUAL[CommandGroup]",
            "COMMAND_VIRTUAL[CommandGroupLabel]",
            "COMMAND_VIRTUAL[CommandSeparator]",
            "COMMAND_VIRTUAL[CommandItem]",
            "COMMAND_VIRTUAL[CommandShortcut]",
            "COMMAND_VIRTUAL[CommandEmpty]",
            "COMMAND_VIRTUAL[CommandLoading]",
            "COMMAND_VIRTUAL[CommandVirtualList]",
            "COMMAND_VIRTUAL[CommandVirtualRow]",
            "CommandVirtualList",
            "CommandVirtualRow",
        ],
        reason: "React's CommandVirtual spreads Command's parts (`{ ...parts, List: CommandVirtualList }`), which the guard reads as a plain object; Angular's is the COMMAND_VIRTUAL array of Command's parts but its List and template, its own CommandVirtualList, and CommandVirtualRow: React's List function returns a Command.Item and the primitive marks it, while an Angular item is the consumer's element in an @for over the List's rows(), bound to its row by the primitive's row directive (`[fuiCommandVirtualRow]=\"row\"`), so the Item stays Command's.",
    },
    {
        framework: "angular",
        item: "toast",
        omits: ["Toast"],
        adds: [
            "TOAST",
            "TOAST[ToastProvider]",
            "TOAST[ToastViewport]",
            "TOAST[ToastRoot]",
            "TOAST[ToastContent]",
            "TOAST[ToastIcon]",
            "TOAST[ToastBody]",
            "TOAST[ToastTitle]",
            "TOAST[ToastDescription]",
            "TOAST[ToastActions]",
            "TOAST[ToastAction]",
            "TOAST[ToastClose]",
            "TOAST[ToastTemplateSimple]",
            "ToastProvider",
            "ToastViewport",
            "ToastRoot",
            "ToastContent",
            "ToastIcon",
            "ToastBody",
            "ToastTitle",
            "ToastDescription",
            "ToastActions",
            "ToastAction",
            "ToastClose",
            "ToastTemplateSimple",
            "injectToastManager",
            "createToastManager",
        ],
        reason: "React's Toast object holds its parts beside two functions and a nested Template object (`useToastManager: ToastPrimitive.useToastManager`, `Template: { Simple }`), so the guard reads it as one plain value. Angular has no namespace object a template can use: the parts are directives and components in the TOAST array, Template.Simple is TemplateSimple among them (`[fuiToastTemplateSimple]`, as Input's templates are), and the manager functions are Fragiola Primitives' injectToastManager (React's useToastManager, an injection function) and createToastManager, exported beside them.",
    },
    {
        framework: "angular",
        item: "chart",
        omits: ["mergeTheme()"],
        reason: "React's mergeTheme returns an object literal, which the parity reads as a function returning parts (`mergeTheme().color`, …) and Angular's shape as a `mergeTheme()` namespace no export can spell. Angular exports the same function, mergeTheme (ui/chart-merge-theme.ts, re-exported by ui/chart.ts), and tests/chart.test.ts holds it to React's output.",
    },
    {
        framework: "angular",
        item: "builder-04",
        omits: ["nextSteps()"],
        reason: "The block's nextSteps (components/workflow-model.ts) returns an object literal (`{ next, skipped }`), which the parity reads as a function returning parts and Angular's shape as a `nextSteps()` namespace no export can spell. Angular's workflow-model.ts is React's file on @fragiola/flow-angular and exports the same nextSteps.",
    },
    {
        framework: "angular",
        item: "builder-02",
        omits: ["newField()", "schemaOf()"],
        reason: "The block's newField and schemaOf (data.ts) return object literals (a field, the schema), which the parity reads as functions returning parts and Angular's shape as `newField()` and `schemaOf()` namespaces no export can spell. Angular's data.ts is React's file on @fragiola/grid-layout-angular and exports the same newField and schemaOf.",
    },
    {
        framework: "angular",
        item: "scheduling-02",
        omits: ["draftOf()", "spanOfDraft()"],
        reason: "The block's draftOf and spanOfDraft (data.ts) return object literals (an event's draft, a span's `{ allDay, start, end }`), which the parity reads as functions returning parts and Angular's shape as `draftOf()` and `spanOfDraft()` namespaces no export can spell. Angular's data.ts is React's file on @fragiola/calendar-angular and exports the same draftOf and spanOfDraft.",
    },
    {
        framework: "angular",
        item: "calendar",
        omits: [
            "Calendar",
            ...reactHelpers("calendarParts", [
                "create",
                "renderCell",
                "rootClass",
                "pageButtonClass",
                "PageIcon",
                "Months",
                "Month",
                "Header",
            ]),
        ],
        adds: [
            ...angularNamespace(
                "CALENDAR",
                DAY_CALENDAR_MEMBERS.map((member) => `Calendar${member}`),
            ),
            "CALENDAR_INPUTS",
            "DAY_CALENDAR_PRIMITIVES",
            "CalendarStyledPart",
            "CalendarSlotPart",
            "CalendarRootPart",
            "DayCalendarTemplatePart",
            "CalendarMonthsPart",
            "CalendarMonthPart",
            "CalendarHeaderPart",
            "CalendarHeadingPart",
            "DayCalendarHeadingPart",
            "CalendarPageButtonPart",
            "CalendarPrevButtonPart",
            "CalendarNextButtonPart",
            "DayCalendarPrevButtonPart",
            "DayCalendarNextButtonPart",
            "CalendarGridPart",
            "CalendarGridHeaderPart",
            "CalendarHeaderCellPart",
            "CalendarGridBodyPart",
            "CalendarRowPart",
            "CalendarCellPart",
            "DayCalendarCellPart",
            "calendarTemplates",
            "calendarCellMarks",
            "calendarRootClass",
            "pageButtonClass",
            "dateKey",
        ],
        reason: `${SPREAD_NAMESPACE} ${PARTS_FACTORY} The cell's markup (React's renderCell) is calendarCellMarks plus the cell template; the page icons are the page buttons' default content; Months, Month and Header are the namespace's own directives.`,
    },
    spreadNamespace("range-calendar", "RangeCalendar", DAY_CALENDAR_MEMBERS),
    spreadNamespace(
        "multiple-calendar",
        "MultipleCalendar",
        DAY_CALENDAR_MEMBERS,
    ),
    {
        framework: "angular",
        item: "month-calendar",
        omits: [
            "MonthCalendar",
            ...reactHelpers("monthCalendarParts", ["create"]),
        ],
        adds: [
            ...angularNamespace(
                "MONTH_CALENDAR",
                MONTH_CALENDAR_MEMBERS.map(
                    (member) => `MonthCalendar${member}`,
                ),
            ),
            "MONTH_CALENDAR_INPUTS",
            "MONTH_CALENDAR_PRIMITIVES",
            "MonthCalendarHeadingPart",
            "MonthCalendarPrevButtonPart",
            "MonthCalendarNextButtonPart",
            "MonthCalendarGridPart",
            "MonthCalendarGridBodyPart",
            "MonthCalendarRowPart",
            "MonthCalendarCellPart",
            "monthCalendarTemplates",
        ],
        reason: `${SPREAD_NAMESPACE} ${PARTS_FACTORY} The page buttons' names (React's \`page\`) are each namespace's \`label\`.`,
    },
    spreadNamespace("year-calendar", "YearCalendar", MONTH_CALENDAR_MEMBERS),
    spreadNamespace(
        "month-range-calendar",
        "MonthRangeCalendar",
        MONTH_CALENDAR_MEMBERS,
    ),
    spreadNamespace(
        "year-range-calendar",
        "YearRangeCalendar",
        MONTH_CALENDAR_MEMBERS,
    ),
    spreadNamespace(
        "calendar-view",
        "CalendarView",
        ["Root", "Trigger", "TemplateSimple"],
        "React's namespace holds the primitive's Root itself (`Root: CalendarViewPrimitive.Root`, a member expression), so the guard reads it as a plain value. Angular's is the namespace's array: CalendarViewRoot (the primitive in hostDirectives, its `view()` read through `#views=\"fuiCalendarViewRoot\"`, Angular's counterpart of the children function), CalendarViewTrigger and CalendarViewTemplateSimple (Template.Simple, its element `contents`).",
    ),
    {
        framework: "angular",
        item: "date-field",
        omits: [
            "DateField",
            ...reactHelpers("segmentParts", ["create", "rootClass"]),
        ],
        adds: [
            ...angularNamespace("DATE_FIELD", [
                "DateFieldRoot",
                "DateFieldInput",
                "DateFieldSegment",
            ]),
            "DATE_FIELD_INPUTS",
            "SEGMENT_PRIMITIVES",
            "SegmentStyledPart",
            "SegmentRootPart",
            "SegmentPart",
            "SegmentInputPart",
            "DateSegmentInputPart",
            "segmentTemplates",
            "segmentRootClass",
        ],
        reason: `${SPREAD_NAMESPACE} ${PARTS_FACTORY} React's \`input\` argument (the Input's \`data-slot\` suffix) is the part's \`segmentsSlot\`.`,
    },
    spreadNamespace("time-field", "TimeField", ["Root", "Input", "Segment"]),
    {
        framework: "angular",
        item: "date-range-field",
        omits: [
            "DateRangeField",
            ...reactHelpers("rangeFieldParts", ["Separator"]),
        ],
        adds: [
            ...angularNamespace("DATE_RANGE_FIELD", [
                "DateRangeFieldRoot",
                "DateRangeFieldInput",
                "DateRangeFieldSegment",
                "DateRangeFieldSeparator",
            ]),
            "RANGE_FIELD_INPUTS",
            "RANGE_SEPARATOR_TEMPLATE",
            "RangeSegmentInputPart",
            "RangeSeparatorPart",
        ],
        reason: `${SPREAD_NAMESPACE} React's rangeFieldParts hands TimeRangeField and the typed range picker its Separator component; an Angular part is declared by the namespace that uses it, so the Separator's look and \`data-slot\` are RangeSeparatorPart (with its template, RANGE_SEPARATOR_TEMPLATE), which each namespace's Separator extends, beside the range Input's part and the Root's inputs.`,
    },
    spreadNamespace("time-range-field", "TimeRangeField", [
        "Root",
        "Input",
        "Segment",
        "Separator",
    ]),
    {
        framework: "angular",
        item: "date-picker",
        omits: [
            "DatePicker",
            ...reactHelpers("pickerParts", ["create", "triggerClass"]),
        ],
        adds: [
            ...angularNamespace("DATE_PICKER", [
                "DatePickerRoot",
                "DatePickerTrigger",
                "DatePickerContent",
                "DatePickerTemplateSimple",
            ]),
            "PICKER_INPUTS",
            "PICKER_TRIGGER_TEMPLATE",
            "PickerTriggerPart",
            "PickerContentPart",
            "pickerTriggerClass",
        ],
        reason: `${SPREAD_NAMESPACE} ${PARTS_FACTORY} React's Content is the Portal, Positioner and Popup around its children; Angular's is a directive on the consumer's \`<ng-template>\` (TemplatePart) whose non-exported frame renders them, the overlay rule. The Root renders no element, so it is a directive on an \`<ng-container>\`.`,
    },
    {
        framework: "angular",
        item: "date-picker-input",
        omits: [
            "DatePickerInput",
            ...reactHelpers("typedPickerParts", ["inputTriggerClass"]),
        ],
        adds: [
            ...angularNamespace("DATE_PICKER_INPUT", [
                "DatePickerInputRoot",
                "DatePickerInputSegments",
                "DatePickerInputSegment",
                "DatePickerInputTrigger",
                "DatePickerInputContent",
            ]),
            "TYPED_PICKER_INPUTS",
            ...[
                "granularity",
                "placeholderValue",
                "hourCycle",
                "timeZone",
                "hideTimeZone",
                "disambiguation",
            ].map((input) => `TYPED_PICKER_INPUTS[${input}]`),
            "TYPED_PICKER_TRIGGER_TEMPLATE",
            "TypedPickerTriggerPart",
            "TypedPickerContentPart",
            "inputTriggerClass",
        ],
        reason: `${SPREAD_NAMESPACE} ${PARTS_FACTORY} React's typedPickerParts hands DateRangePickerInput its trigger's look; in Angular it is TypedPickerTriggerPart (with its template) and TypedPickerContentPart, which both typed pickers' directives extend, beside the field's inputs their Roots forward (TYPED_PICKER_INPUTS).`,
    },
    spreadNamespace("date-range-picker", "DateRangePicker", [
        "Root",
        "Trigger",
        "Content",
    ]),
    spreadNamespace("date-range-picker-input", "DateRangePickerInput", [
        "Root",
        "Segments",
        "Segment",
        "Separator",
        "Trigger",
        "Content",
    ]),
    spreadNamespace("month-picker", "MonthPicker", [
        "Root",
        "Trigger",
        "Content",
    ]),
    spreadNamespace("month-range-picker", "MonthRangePicker", [
        "Root",
        "Trigger",
        "Content",
    ]),
    spreadNamespace("year-picker", "YearPicker", [
        "Root",
        "Trigger",
        "Content",
    ]),
    spreadNamespace("year-range-picker", "YearRangePicker", [
        "Root",
        "Trigger",
        "Content",
    ]),
    {
        framework: "angular",
        item: "color-picker",
        omits: [
            "COLOR_PICKER_PARTS[colorPickerPartsControls]",
            "colorPickerPartsControls",
        ],
        adds: [
            "COLOR_PICKER_PARTS[ColorPickerControls]",
            "ColorPickerControls",
        ],
        reason: "React's `colorPickerParts.Controls` (its local `ColorPickerControls`, the popover's building block) is the `ColorPickerControls` component (`[fuiColorPickerControls]`, its host `contents` as React's fragment) in the COLOR_PICKER_PARTS array: a class keeps React's component name, not the lower-case object's member path.",
    },
    {
        framework: "angular",
        item: "data-02",
        omits: reactHelpers("KIND_ICONS", [
            "image",
            "document",
            "sheet",
            "archive",
            "code",
        ]).slice(1),
        reason: "React's KIND_ICONS (file-list.tsx) maps each file kind to a lucide component, an object of identifiers the guard reads as a namespace of parts; Angular's is the same map of `@lucide/angular` icon classes (`LucideFileImage`…, rendered by `[lucideIcon]`), a plain value exported as KIND_ICONS (components/file-format.ts, as Vue's), with no members of its own.",
    },
    angularSpecial("splitter", "Splitter", [
        "Grip",
        "Group",
        "Panel",
        "Separator",
    ]),
    angularSpecial("tree", "Tree", [
        "Checkbox",
        "DropIndicator",
        "Empty",
        "Group",
        "ItemContent",
        "Item",
        "Items",
        "Label",
        "LiveRegion",
        "LoadError",
        "Loading",
        "Rename",
        "Retry",
        "Root",
        "Toggle",
        "VirtualItems",
    ]),
    angularSpecial("dockable", "Dockable", [
        "BorderContent",
        "Border",
        "Borders",
        "DragGroup",
        "DragSource",
        "DropIndicator",
        "DropZone",
        "EdgeIndicator",
        "MaximizeTrigger",
        "Panel",
        "Panels",
        "PopoutTrigger",
        "Popout",
        "Root",
        "Row",
        "Splitter",
        "TabClose",
        "TabLabel",
        "TabList",
        "TabOverflowMenu",
        "TabOverflowTrigger",
        "TabRename",
        "TabSetActions",
        "TabSetContent",
        "TabSetHeader",
        "TabSet",
        "Tab",
    ]),
    angularSpecial("grid-layout", "GridLayout", [
        "Cells",
        "Content",
        "DragHandle",
        "DragPreview",
        "DragSource",
        "Header",
        "Item",
        "Items",
        "Placeholder",
        "ResizeHandle",
        "Root",
        "Title",
    ]),
    angularSpecial("data-grid", "DataGrid", [
        "Body",
        "CellEditor",
        "Cell",
        "Cells",
        "ColumnResizer",
        "Empty",
        "Grid",
        "HeaderCell",
        "HeaderCells",
        "HeaderFilter",
        "HeaderLabel",
        "HeaderRow",
        "HeaderRows",
        "HeaderTitle",
        "Header",
        "Pagination",
        "Root",
        "Row",
        "Rows",
        "SelectAllCell",
        "SelectCell",
        "SortIndicator",
    ]),
    angularSpecial("dnd", "Dnd", [
        "DragHandle",
        "DragOverlay",
        "Draggable",
        "Droppable",
        "Item",
        "List",
        "SortableGroup",
        "Sortable",
        "Swappable",
    ]),
    angularSpecial(
        "query-builder",
        "QueryBuilder",
        [
            "Actions",
            "AddGroup",
            "AddRule",
            "Clone",
            "CombinatorControl",
            "Combinator",
            "DropIndicator",
            "Empty",
            "FieldSelect",
            "Group",
            "Handle",
            "Header",
            "Not",
            "OperatorSelect",
            "Remove",
            "Root",
            "Rule",
            "Rules",
            "ValueSourceSelect",
            "Value",
        ],
        {
            omits: [
                "BooleanValue",
                "ListValue",
                "MultiselectValue",
                "SelectValue",
                "TextValue",
            ],
            adds: [
                "QueryBuilderBooleanValue",
                "QueryBuilderListValue",
                "QueryBuilderMultiselectValue",
                "QueryBuilderSelectValue",
                "QueryBuilderTextValue",
            ],
            reason: "React's value pieces (values/*: BooleanValue, ListValue, MultiselectValue, SelectValue, TextValue) are components QueryBuilder.Value renders; in Angular's one flat selector scope `[fuiSelectValue]` is Select's own Value, so the five carry the namespace as the parts do (QueryBuilderSelectValue, `[fuiQueryBuilderSelectValue]`), outside the QUERY_BUILDER array as React's are outside its namespace.",
        },
    ),
    angularSpecial("pivot-table", "PivotTable", [
        "AreaEmpty",
        "AreaLabel",
        "Area",
        "Areas",
        "Body",
        "Cell",
        "Cols",
        "Corner",
        "DragPreview",
        "DropIndicator",
        "FieldFilter",
        "FieldLabel",
        "Field",
        "Frame",
        "Head",
        "HeaderCell",
        "HeaderLabel",
        "Root",
        "Row",
        "Rows",
        "Table",
        "Toggle",
        "ValueMenu",
        "Value",
        "Zone",
    ]),
    angularSpecial("flow", "Flow", [
        "Background",
        "ConnectionLine",
        "Controls",
        "EdgeHit",
        "EdgeLabel",
        "EdgePath",
        "EdgeToolbar",
        "Edge",
        "Edges",
        "FitView",
        "GroupLabel",
        "Group",
        "Handle",
        "MiniMapMask",
        "MiniMapNode",
        "MiniMap",
        "NodeResizer",
        "NodeToolbar",
        "Node",
        "NodesSelection",
        "Nodes",
        "Panel",
        "ReconnectAnchor",
        "ResizeHandle",
        "Root",
        "SelectionBox",
        "ToggleInteractive",
        "Viewport",
        "ZoomIn",
        "ZoomOut",
    ]),
    angularSpecial("event-calendar", "EventCalendar", [
        "AllDayLabel",
        "AllDayRow",
        "Body",
        "BusinessHours",
        "ColumnEvents",
        "ColumnHeader",
        "ColumnHeaders",
        "Column",
        "Columns",
        "DayEvents",
        "DayGrid",
        "DayHeader",
        "DayNumber",
        "Day",
        "Days",
        "DragPreview",
        "Empty",
        "EventTime",
        "EventTitle",
        "ListDay",
        "ListDays",
        "ListEvent",
        "ListHeading",
        "List",
        "Loading",
        "MorePopover",
        "More",
        "Next",
        "NowIndicator",
        "Previous",
        "ResizeHandle",
        "Root",
        "Scroller",
        "Segment",
        "Selection",
        "SlotLabel",
        "SlotRow",
        "SlotRows",
        "Slot",
        "Slots",
        "TimeEvent",
        "TimeGrid",
        "Title",
        "Today",
        "Toolbar",
        "ViewButton",
        "ViewSwitch",
        "WeekNumber",
        "Week",
        "Weeks",
    ]),
    angularSpecial(
        "gantt",
        "Gantt",
        [
            "Bar",
            "Baseline",
            "Cell",
            "DragPreview",
            "DropIndicator",
            "LinkHandle",
            "LinkPreview",
            "Link",
            "Links",
            "ListHeader",
            "ListSpacer",
            "ProgressHandle",
            "Progress",
            "ResizeHandle",
            "Root",
            "Row",
            "Rows",
            "ScaleCell",
            "ScaleRow",
            "Scale",
            "TaskName",
            "TimelineCell",
            "Toggle",
            "ZoomControl",
        ],
        {
            adds: [
                "GANTT[GanttScaleItemDirective]",
                "GANTT[GanttScaleRowItemDirective]",
                "GANTT[GanttRowsItemDirective]",
                "GANTT[GanttLinksItemDirective]",
            ],
            reason: "React's Scale, ScaleRow, Rows and Links take a children function; Angular's are the adapter's own templates (`<ng-template ganttRowsItem let-task>`…), which GANTT carries so one import is enough.",
        },
    ),
    {
        framework: "angular",
        item: "color-picker-popover",
        omits: ["ColorPickerPopover"],
        adds: [
            "COLOR_PICKER_POPOVER",
            "COLOR_PICKER_POPOVER[ColorPickerPopoverContent]",
            "COLOR_PICKER_POPOVER[ColorPickerPopoverRoot]",
            "COLOR_PICKER_POPOVER[ColorPickerPopoverTemplateSimple]",
            "COLOR_PICKER_POPOVER[ColorPickerPopoverTrigger]",
            "ColorPickerPopoverContent",
            "ColorPickerPopoverRoot",
            "ColorPickerPopoverTemplateSimple",
            "ColorPickerPopoverTrigger",
        ],
        reason: "React's namespace holds its template one level down (`ColorPickerPopover.Template.Simple`), so the guard reads `ColorPickerPopover` as a plain object, not a namespace of parts. In Angular it is a namespace like any other: an exported directive or component per part, `ColorPickerPopoverTemplateSimple` among them (`[fuiColorPickerPopoverTemplateSimple]`), and the COLOR_PICKER_POPOVER array of them for a component's `imports`; nothing is left for a `ColorPickerPopover` object to name. React's `Root` is the primitive's own (`ColorPickerPopoverPrimitive.Root`); in Angular it is `ColorPickerPopoverRoot`, a directive on `<ng-container>` composing it.",
    },
];
