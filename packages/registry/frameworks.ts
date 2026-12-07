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
     * The Fragiola Primitives package of the framework (`@fragiola/primitives-vue@0.3.1`):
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
        primitives: "@fragiola/primitives-vue@0.3.1",
        packages: /^(?:vue|@fragiola\/primitives-vue|@lucide\/vue)(?:\/|$)/,
        extensions: [".vue", ".ts"],
    },
    {
        name: "angular",
        title: "Angular",
        primitives: "@fragiola/primitives-angular@0.3.1",
        packages:
            /^(?:@angular\/[\w-]+|rxjs|@fragiola\/primitives-angular|@lucide\/angular)(?:\/|$)/,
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

/** The npm name of a dependency entry (`@fragiola/primitives-vue@0.3.1` → `@fragiola/primitives-vue`). */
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
 * An Angular item whose React namespace holds a nested `Template: { Simple }`
 * object: the parity reader takes such an object for a plain value (its
 * member is no identifier), so React's shape is the bare `Name`. Angular
 * exports the namespace as every other: its SCREAMING_SNAKE array of part
 * classes, `Template.Simple` among them as `<Name>TemplateSimple`
 * (`[fui<Name>TemplateSimple]`).
 */
function nestedTemplateIdiom(
    item: string,
    namespace: string,
    array: string,
    members: string[],
): FrameworkIdiom {
    return {
        framework: "angular",
        item,
        omits: [namespace],
        adds: [
            array,
            ...members.flatMap((member) => [
                `${namespace}${member}`,
                `${array}[${namespace}${member}]`,
            ]),
        ],
        reason: `React's ${namespace} is an object whose Template member is itself an object (\`${namespace}.Template.Simple\`), which no Angular template can reach: a part reaches a component only through \`imports\`. ${namespace} is the ${array} array of its part classes, as every Angular namespace is, Template.Simple among them as ${namespace}TemplateSimple ([fui${namespace}TemplateSimple]).`,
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
        item: "rating",
        omits: ["Rating"],
        adds: [
            "RATING",
            "RATING[RatingRoot]",
            "RATING[RatingItem]",
            "RATING[RatingHiddenInput]",
            "RATING[RatingTemplateSimple]",
            "RatingRoot",
            "RatingItem",
            "RatingHiddenInput",
            "RatingTemplateSimple",
        ],
        reason: "React's Rating object nests a namespace (`Rating.Template.Simple`), so the parity check reads it as a plain object, not a namespace of parts. Angular has no nested arrays of directives: the parts are classes (RatingRoot, RatingItem, RatingHiddenInput) and the template is RatingTemplateSimple (`[fuiRatingTemplateSimple]`), all in the RATING array, React's namespace in Angular's idiom.",
    },
    {
        framework: "angular",
        item: "base",
        adds: ["TemplatePart"],
        reason: "A Content or a Portal is a directive on the consumer's <ng-template>, so its children are created when the primitive opens, as React mounts them: TemplatePart is that part's base, which creates the component rendering its markup (portal, positioner, popup) in the template's place, with the part's injector.",
    },
<<<<<<< HEAD
<<<<<<< HEAD
    {
        framework: "angular",
<<<<<<< HEAD
        item: "color-area",
        omits: ["ColorArea"],
        adds: [
            "COLOR_AREA",
            "COLOR_AREA[ColorAreaInput]",
            "COLOR_AREA[ColorAreaRoot]",
            "COLOR_AREA[ColorAreaTemplateSimple]",
            "COLOR_AREA[ColorAreaThumb]",
            "ColorAreaInput",
            "ColorAreaRoot",
            "ColorAreaTemplateSimple",
            "ColorAreaThumb",
        ],
        reason: "React's namespace holds its template one level down (`ColorArea.Template.Simple`), so the guard reads `ColorArea` as a plain object, not a namespace of parts. In Angular it is a namespace like any other: an exported directive or component per part, `ColorAreaTemplateSimple` among them (`[fuiColorAreaTemplateSimple]`), and the COLOR_AREA array of them for a component's `imports`; nothing is left for a `ColorArea` object to name.",
    },
    {
        framework: "angular",
        item: "color-wheel",
        omits: ["ColorWheel"],
        adds: [
            "COLOR_WHEEL",
            "COLOR_WHEEL[ColorWheelRoot]",
            "COLOR_WHEEL[ColorWheelTemplateSimple]",
            "COLOR_WHEEL[ColorWheelThumb]",
            "COLOR_WHEEL[ColorWheelTrack]",
            "ColorWheelRoot",
            "ColorWheelTemplateSimple",
            "ColorWheelThumb",
            "ColorWheelTrack",
        ],
        reason: "React's namespace holds its template one level down (`ColorWheel.Template.Simple`), so the guard reads `ColorWheel` as a plain object, not a namespace of parts. In Angular it is a namespace like any other: an exported directive or component per part, `ColorWheelTemplateSimple` among them (`[fuiColorWheelTemplateSimple]`), and the COLOR_WHEEL array of them for a component's `imports`; nothing is left for a `ColorWheel` object to name.",
    },
    {
        framework: "angular",
        item: "color-slider",
        omits: ["ColorSlider"],
        adds: [
            "COLOR_SLIDER",
            "COLOR_SLIDER[ColorSliderLabel]",
            "COLOR_SLIDER[ColorSliderOutput]",
            "COLOR_SLIDER[ColorSliderRoot]",
            "COLOR_SLIDER[ColorSliderTemplateSimple]",
            "COLOR_SLIDER[ColorSliderThumb]",
            "COLOR_SLIDER[ColorSliderTrack]",
            "ColorSliderLabel",
            "ColorSliderOutput",
            "ColorSliderRoot",
            "ColorSliderTemplateSimple",
            "ColorSliderThumb",
            "ColorSliderTrack",
        ],
        reason: "React's namespace holds its template one level down (`ColorSlider.Template.Simple`), so the guard reads `ColorSlider` as a plain object, not a namespace of parts. In Angular it is a namespace like any other: an exported directive or component per part, `ColorSliderTemplateSimple` among them (`[fuiColorSliderTemplateSimple]`), and the COLOR_SLIDER array of them for a component's `imports`; nothing is left for a `ColorSlider` object to name.",
    },
    {
        framework: "angular",
        item: "color-swatch-picker",
        omits: ["ColorSwatchPicker"],
        adds: [
            "COLOR_SWATCH_PICKER",
            "COLOR_SWATCH_PICKER[ColorSwatchPickerItem]",
            "COLOR_SWATCH_PICKER[ColorSwatchPickerRoot]",
            "COLOR_SWATCH_PICKER[ColorSwatchPickerTemplateSimple]",
            "ColorSwatchPickerItem",
            "ColorSwatchPickerRoot",
            "ColorSwatchPickerTemplateSimple",
        ],
        reason: "React's namespace holds its template one level down (`ColorSwatchPicker.Template.Simple`), so the guard reads `ColorSwatchPicker` as a plain object, not a namespace of parts. In Angular it is a namespace like any other: an exported directive or component per part, `ColorSwatchPickerTemplateSimple` among them (`[fuiColorSwatchPickerTemplateSimple]`), and the COLOR_SWATCH_PICKER array of them for a component's `imports`; nothing is left for a `ColorSwatchPicker` object to name.",
    },
    {
        framework: "angular",
        item: "color-picker",
        omits: [
            "COLOR_PICKER_PARTS[colorPickerPartsControls]",
            "ColorPicker",
            "colorPickerPartsControls",
        ],
        adds: [
            "COLOR_PICKER",
            "COLOR_PICKER[ColorPickerEyeDropperTrigger]",
            "COLOR_PICKER[ColorPickerFormatSelect]",
            "COLOR_PICKER[ColorPickerRoot]",
            "COLOR_PICKER[ColorPickerTemplateSimple]",
            "COLOR_PICKER_PARTS[ColorPickerControls]",
            "ColorPickerControls",
            "ColorPickerEyeDropperTrigger",
            "ColorPickerFormatSelect",
            "ColorPickerRoot",
            "ColorPickerTemplateSimple",
        ],
        reason: "React's namespace holds its template one level down (`ColorPicker.Template.Simple`), so the guard reads `ColorPicker` as a plain object, not a namespace of parts. In Angular it is a namespace like any other: an exported directive or component per part, `ColorPickerTemplateSimple` among them (`[fuiColorPickerTemplateSimple]`), and the COLOR_PICKER array of them for a component's `imports`; nothing is left for a `ColorPicker` object to name. React's `colorPickerParts.Controls` (its local `ColorPickerControls`, the popover's building block) is the `ColorPickerControls` component (`[fuiColorPickerControls]`, its host `contents` as React's fragment) in the COLOR_PICKER_PARTS array: a class keeps React's component name, not the object's lower-case member path.",
    },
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
=======
        item: "steps",
        omits: ["Steps"],
        adds: [
            "STEPS",
            "StepsRoot",
            "StepsList",
            "StepsItem",
            "StepsTrigger",
            "StepsIndicator",
            "StepsText",
            "StepsTitle",
            "StepsDescription",
            "StepsSeparator",
            "StepsContent",
            "StepsCompletedContent",
            "StepsPrevTrigger",
            "StepsNextTrigger",
            "StepsActions",
            "StepsTemplateSimple",
            "STEPS[StepsRoot]",
            "STEPS[StepsList]",
            "STEPS[StepsItem]",
            "STEPS[StepsTrigger]",
            "STEPS[StepsIndicator]",
            "STEPS[StepsText]",
            "STEPS[StepsTitle]",
            "STEPS[StepsDescription]",
            "STEPS[StepsSeparator]",
            "STEPS[StepsContent]",
            "STEPS[StepsCompletedContent]",
            "STEPS[StepsPrevTrigger]",
            "STEPS[StepsNextTrigger]",
            "STEPS[StepsActions]",
            "STEPS[StepsTemplateSimple]",
        ],
        reason: "React's Steps holds its template as a nested object (`Steps.Template.Simple`), so the guard reads it as a plain value, not a namespace of parts. Angular has no namespace a template can use: each part is a directive class (`StepsRoot`, `[fuiStepsRoot]`), Template.Simple is StepsTemplateSimple, and the namespace is the STEPS array of them for a component's `imports`.",
>>>>>>> epic-274/b2-navigation
    },
=======
    nestedTemplateIdiom("editable", "Editable", "EDITABLE", [
        "Root",
        "Area",
        "Preview",
        "Input",
        "EditTrigger",
        "SubmitTrigger",
        "CancelTrigger",
        "TemplateSimple",
    ]),
    nestedTemplateIdiom("clipboard", "Clipboard", "CLIPBOARD", [
        "Root",
        "Control",
        "Input",
        "Trigger",
        "Indicator",
        "TemplateSimple",
    ]),
    nestedTemplateIdiom("tags-input", "TagsInput", "TAGS_INPUT", [
        "Root",
        "Control",
        "Input",
        "Tag",
        "TagText",
        "TagRemove",
        "TagInput",
        "ClearTrigger",
        "TemplateSimple",
    ]),
    nestedTemplateIdiom("tag-group", "TagGroup", "TAG_GROUP", [
        "Root",
        "Label",
        "List",
        "Tag",
        "TagCell",
        "RemoveButton",
        "TemplateSimple",
    ]),
>>>>>>> epic-274/a2-fields
=======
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
        item: "cascade-select",
        omits: ["CascadeSelect"],
        adds: [
            "CASCADE_SELECT",
            "CASCADE_SELECT[CascadeSelectRoot]",
            "CASCADE_SELECT[CascadeSelectTrigger]",
            "CASCADE_SELECT[CascadeSelectValue]",
            "CASCADE_SELECT[CascadeSelectContent]",
            "CASCADE_SELECT[CascadeSelectLevel]",
            "CASCADE_SELECT[CascadeSelectItem]",
            "CASCADE_SELECT[CascadeSelectTemplateSimple]",
            "CascadeSelectRoot",
            "CascadeSelectTrigger",
            "CascadeSelectValue",
            "CascadeSelectContent",
            "CascadeSelectLevel",
            "CascadeSelectItem",
            "CascadeSelectTemplateSimple",
        ],
        reason: "React's CascadeSelect namespace nests its template (`Template: { Simple }`), so the guard reads it as a plain object; Angular's namespace is the CASCADE_SELECT array of its parts, the template among them as CascadeSelectTemplateSimple (`[fuiCascadeSelectTemplateSimple]`): a template reaches a component only through `imports`, never through a property of a class, as Input's TEMPLATE.",
    },
    {
        framework: "angular",
        item: "command",
        omits: ["Command"],
        adds: [
            "COMMAND",
            "COMMAND[CommandRoot]",
            "COMMAND[CommandInput]",
            "COMMAND[CommandList]",
            "COMMAND[CommandGroup]",
            "COMMAND[CommandGroupLabel]",
            "COMMAND[CommandSeparator]",
            "COMMAND[CommandItem]",
            "COMMAND[CommandShortcut]",
            "COMMAND[CommandEmpty]",
            "COMMAND[CommandLoading]",
            "COMMAND[CommandTemplateSimple]",
            "CommandRoot",
            "CommandInput",
            "CommandList",
            "CommandGroup",
            "CommandGroupLabel",
            "CommandSeparator",
            "CommandItem",
            "CommandShortcut",
            "CommandEmpty",
            "CommandLoading",
            "CommandTemplateSimple",
        ],
        reason: "React's Command namespace nests its template (`Template: { Simple }`), so the guard reads it as a plain object; Angular's namespace is the COMMAND array of its parts, the template among them as CommandTemplateSimple (`[fuiCommandTemplateSimple]`): a template reaches a component only through `imports`, never through a property of a class, as Input's TEMPLATE.",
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
>>>>>>> epic-274/a3-lists
];
