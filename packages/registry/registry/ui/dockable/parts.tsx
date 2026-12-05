"use client";

import {
    type AnyTypes,
    type BorderContentProps,
    type BorderProps,
    type BordersProps,
    Dockable as DockablePrimitive,
    type DockableTypes,
    type DropIndicatorProps,
    type EdgeIndicatorProps,
    MAIN_LAYOUT,
    type PanelProps,
    type PopoutProps,
    type PopoutTriggerProps,
    type RootProps,
    type RowProps,
    type SplitterProps,
    type TabContainer,
    type TabListProps,
    type TabOf,
    type TabOverflowTriggerProps,
    type TabProps,
    type TabSetContentProps,
    type TabSetProps,
    type TabsetNode,
    useDockable,
    useModelState,
    useTabOverflow,
} from "@fragiola/dockable-react";
import {
    ArrowDownToLineIcon,
    ChevronDownIcon,
    Maximize2Icon,
    Minimize2Icon,
    SquareArrowOutUpRightIcon,
    XIcon,
} from "lucide-react";
import * as React from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { iconSize } from "#/atoms/icon";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Field } from "#/ui/field";

// Dockable's parts, styled. Behaviour, accessibility, measurement and drag
// and drop come from @fragiola/dockable-react; appearance comes from the
// `dock` family. Each part wraps the primitive of the same name and only adds
// its member's classes — `render`, `ref`, handlers and the rest pass through
// untouched, and the generic registry type (`Dockable.Row<Types>`) is kept.
//
// The pieces the package leaves to the app — a tab's close button, the
// tabset's maximize button, the overflow menu, a tab's rename field — are
// parts here too, built on Clickable, DropdownMenu, Field and Input. Each asks the model before it renders
// (`model.can`) and acts through a command (`model.run`), so a middleware
// veto or a pinned tab hides the button instead of leaving one that does
// nothing. They read the model with `useModelState`, which re-renders them
// when the answer changes. Their accessible names are English defaults; a
// consumer's `aria-label` wins.
//
// The model API (createModel, commands, types) is not re-exported: it is
// imported from the package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

// A primitive's className is a string or a function of its state: the
// member's classes go in front of either, and cn lets the consumer's win.
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return cn(base, className);
}

// The palette class the root wears, for the popout windows: in a window's
// document the root is not an ancestor, so the window's floor repeats it.
const RootPaletteContext = React.createContext<string | undefined>(undefined);

// The popout host page the item installs lands in the project root's
// public/, served at `/popout.html`. The package's own default is relative
// to the page ("popout.html"), which a nested route would resolve to a 404.
// Under a base path, pass `popoutURL` (Vite: `${import.meta.env.BASE_URL}
// popout.html`).
// Every row's splitter — the root row, nested rows, a popout's rows — is the
// styled one, from the root's single `renderSplitter`; a row's own still wins.
function Root<T extends DockableTypes = AnyTypes>({
    className,
    popoutURL = "/popout.html",
    renderSplitter = (splitter) => <Splitter {...splitter} />,
    children,
    ...props
}: RootProps<T>) {
    const palette =
        typeof className === "string"
            ? className
                  .split(/\s+/)
                  .filter((name) => name.startsWith("palette-"))
                  .join(" ") || undefined
            : undefined;
    return (
        <DockablePrimitive.Root
            data-slot="dockable"
            className={withClass(dock.root(), className)}
            popoutURL={popoutURL}
            renderSplitter={renderSplitter}
            {...props}
        >
            <RootPaletteContext.Provider value={palette}>
                {children}
            </RootPaletteContext.Provider>
        </DockablePrimitive.Root>
    );
}

// A row lays its children out by weight; the root row carries the gutter.
// Its splitters are the root's (see Root).
function Row<T extends DockableTypes = AnyTypes>({
    className,
    ...props
}: RowProps<T>) {
    return (
        <DockablePrimitive.Row
            data-slot="dockable-row"
            className={withClass(dock.row(), className)}
            {...props}
        />
    );
}

// A splitter has no name of its own (`role="separator"`): "Resize" unless
// the consumer gives one.
// It draws the handle's mark (`dock.splitterMark`, the Splitter's grip)
// unless the consumer gives children of its own.
function Splitter<T extends DockableTypes = AnyTypes>({
    className,
    children,
    ...props
}: SplitterProps<T>) {
    return (
        <DockablePrimitive.Splitter
            data-slot="dockable-splitter"
            aria-label="Resize"
            className={withClass(dock.splitter(), className)}
            {...props}
        >
            {children ?? (
                <span
                    data-slot="dockable-splitter-mark"
                    aria-hidden="true"
                    className={dock.splitterMark()}
                />
            )}
        </DockablePrimitive.Splitter>
    );
}

function TabSet<T extends DockableTypes = AnyTypes>({
    className,
    ...props
}: TabSetProps<T>) {
    return (
        <DockablePrimitive.TabSet
            data-slot="dockable-tabset"
            className={withClass(dock.tabset(), className)}
            {...props}
        />
    );
}

// The bar above a tabset's content — not a primitive: the place for the
// tab list, the overflow trigger and the actions.
function TabSetHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="dockable-tabset-header"
            className={cn(dock.header(), className)}
            {...props}
        />
    );
}

// In a popout window the strip keeps every tab and scrolls (`overflow`
// defaults to false there): the overflow menu is a DropdownMenu, whose
// popup portals into the main document's body — it would open in the other
// window. In the main layout Dockable manages overflow, as by default. An
// explicit `overflow` wins either way.
function TabList<T extends DockableTypes = AnyTypes>({
    className,
    overflow,
    ...props
}: TabListProps<T>) {
    const { layoutId } = useDockable<T>();
    const managed = overflow ?? layoutId === MAIN_LAYOUT;
    const strip = managed ? dock.tabList() : dock.scrollingTabList();
    return (
        <DockablePrimitive.TabList
            data-slot="dockable-tab-list"
            className={withClass(strip, className)}
            overflow={managed}
            {...props}
        />
    );
}

// The tab carries the active tabset's marker after its content, so a
// hand-composed layout marks it too.
function Tab<T extends DockableTypes = AnyTypes>({
    className,
    children,
    ...props
}: TabProps<T>) {
    return (
        <DockablePrimitive.Tab
            data-slot="dockable-tab"
            className={withClass(dock.tab(), className)}
            {...props}
        >
            {children}
            <span aria-hidden="true" className={dock.tabMarker()} />
        </DockablePrimitive.Tab>
    );
}

function TabLabel({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="dockable-tab-label"
            className={cn(dock.tabLabel(), className)}
            {...props}
        />
    );
}

function TabSetContent(props: TabSetContentProps) {
    return (
        <DockablePrimitive.TabSetContent
            data-slot="dockable-tabset-content"
            {...props}
        />
    );
}

function Panel<T extends DockableTypes = AnyTypes>({
    className,
    ...props
}: PanelProps<T>) {
    return (
        <DockablePrimitive.Panel
            data-slot="dockable-panel"
            className={withClass(dock.panel(), className)}
            {...props}
        />
    );
}

function DropIndicator({ className, ...props }: DropIndicatorProps) {
    return (
        <DockablePrimitive.DropIndicator
            data-slot="dockable-drop-indicator"
            className={withClass(dock.dropIndicator(), className)}
            {...props}
        />
    );
}

function EdgeIndicator({ className, ...props }: EdgeIndicatorProps) {
    return (
        <DockablePrimitive.EdgeIndicator
            data-slot="dockable-edge-indicator"
            className={withClass(dock.edgeIndicator(), className)}
            {...props}
        />
    );
}

function Border<T extends DockableTypes = AnyTypes>({
    className,
    ...props
}: BorderProps<T>) {
    return (
        <DockablePrimitive.Border
            data-slot="dockable-border"
            className={withClass(dock.border(), className)}
            {...props}
        />
    );
}

// A border's panel area defaults its splitter to the styled one too.
function BorderContent<T extends DockableTypes = AnyTypes>({
    className,
    renderSplitter = (border) => <Splitter node={border} />,
    ...props
}: BorderContentProps<T>) {
    return (
        <DockablePrimitive.BorderContent
            data-slot="dockable-border-content"
            className={withClass(dock.borderContent(), className)}
            renderSplitter={renderSplitter}
            {...props}
        />
    );
}

// A window's floor wears the root's palette class (a string className on
// Root), so a re-tinted layout keeps its colours when a tab pops out.
function Popout<T extends DockableTypes = AnyTypes>({
    className,
    ...props
}: PopoutProps<T>) {
    const palette = React.useContext(RootPaletteContext);
    return (
        <DockablePrimitive.Popout
            data-slot="dockable-popout"
            className={withClass(cn(dock.popoutRoot(), palette), className)}
            {...props}
        />
    );
}

// The header's buttons, after the tab list and the overflow trigger.
function TabSetActions({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="dockable-tabset-actions"
            className={cn(dock.actions(), className)}
            {...props}
        />
    );
}

type ActionProps = Omit<
    React.ComponentProps<typeof Clickable.Button>,
    "variant" | "size" | "shape"
>;

// A tab's close button, rendered only while `tab.close` would apply (the
// tab's closable, not pinned, no veto). The tab stays the tab stop —
// Ctrl+Delete closes it from the keyboard (Dockable's keyMap) — so the
// button is out of the tab sequence, and a press on it neither selects the
// tab nor activates its tabset.
function TabClose<T extends DockableTypes = AnyTypes>({
    node,
    className,
    children,
    onClick,
    onPointerDown,
    ...props
}: ActionProps & { node: TabOf<T> }) {
    const { model } = useDockable<T>();
    const closeable = useModelState<T, boolean>((_, current) =>
        current.can("tab.close", { tabId: node.id }),
    );
    if (!closeable) return null;
    return (
        <Clickable.Button
            data-slot="dockable-tab-close"
            variant="icon"
            size="xs"
            shape="square"
            tabIndex={-1}
            aria-label={`Close ${node.label}`}
            className={cn(dock.tabAction(), className as string)}
            {...props}
            onPointerDown={(event) => {
                event.stopPropagation();
                onPointerDown?.(event);
            }}
            onClick={(event) => {
                event.stopPropagation();
                onClick?.(event);
                if (!event.defaultPrevented) {
                    model.run("tab.close", { tabId: node.id });
                }
            }}
        >
            {children ?? <XIcon className={iconSize.buttonSm} />}
        </Clickable.Button>
    );
}

// Maximizes the tabset, or restores the layout when it is the maximized one
// — a toggle (`aria-pressed`), so its name stays the same. Rendered only
// while the model allows the change (a tabset alone in its layout cannot
// maximize).
function MaximizeTrigger<T extends DockableTypes = AnyTypes>({
    node,
    children,
    onClick,
    ...props
}: ActionProps & { node: TabsetNode<T> }) {
    const { model } = useDockable<T>();
    const maximized = useModelState<T, boolean>((_, current) =>
        current.is("tabset-maximized", { tabsetId: node.id }),
    );
    const allowed = useModelState<T, boolean>((_, current) =>
        current.can("tabset.maximize", {
            tabsetId: node.id,
            value: !current.is("tabset-maximized", { tabsetId: node.id }),
        }),
    );
    if (!allowed) return null;
    return (
        <Clickable.Button
            data-slot="dockable-maximize-button"
            variant="icon"
            size="sm"
            shape="square"
            aria-label="Maximize"
            aria-pressed={maximized}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) {
                    model.run("tabset.maximize", {
                        tabsetId: node.id,
                        value: !maximized,
                    });
                }
            }}
        >
            {children ??
                (maximized ? (
                    <Minimize2Icon className={iconSize.buttonSm} />
                ) : (
                    <Maximize2Icon className={iconSize.buttonSm} />
                ))}
        </Clickable.Button>
    );
}

type TabRenameProps<T extends DockableTypes = AnyTypes> = Omit<
    React.ComponentProps<typeof Input>,
    "defaultValue" | "value" | "className" | "ref"
> & {
    /** The tab it renames. */
    node: TabOf<T>;
    /** Called when the editor closes: committed, cancelled or left. */
    onDone: () => void;
    className?: string;
};

// A tab's rename field, the UI Dockable leaves to the app: the registry's
// Input in a Field frame (rule 3: the frame is Field.Row, the control carries
// no body), as Tree's Rename. Render it inside the Tab in place of its label
// while the tab renames — the tab's `onRenameRequest` (F2) or a double click
// opens it, after `model.can("tab.rename")`. It opens with the label, focused
// and selected; Enter runs `tab.rename` and Escape cancels, both giving focus
// back to the tab; leaving it commits. A name the model refuses, or an empty
// one, marks the field invalid (`data-invalid` on Field.Root turns it danger)
// and keeps it open. Dockable 0.4 keeps an editor's keys and pointer inside a
// tab button: they are not tab keys there. Named "Rename <label>" unless
// given an `aria-label`.
function TabRename<T extends DockableTypes = AnyTypes>({
    node,
    onDone,
    className,
    onChange,
    onKeyDown,
    onBlur,
    ...props
}: TabRenameProps<T>) {
    const { model } = useDockable<T>();
    const [value, setValue] = React.useState(node.label);
    const [invalid, setInvalid] = React.useState(false);
    // Enter and Escape move focus to the tab, which blurs the field: the
    // blur must not commit a second time.
    const settled = React.useRef(false);
    const input = React.useRef<HTMLInputElement>(null);
    React.useEffect(() => {
        input.current?.focus();
        input.current?.select();
    }, []);
    const close = (refocus: boolean) => {
        settled.current = true;
        const tab = input.current?.closest<HTMLElement>("[role=tab]");
        onDone();
        if (refocus) tab?.focus();
    };
    // true when the name was taken (or unchanged)
    const commit = () => {
        const label = value.trim();
        if (label === node.label) return true;
        const payload = { tabId: node.id, label };
        if (label === "" || !model.can("tab.rename", payload)) {
            setInvalid(true);
            return false;
        }
        model.run("tab.rename", payload);
        return true;
    };
    return (
        <Field.Root
            data-slot="dockable-tab-rename"
            invalid={invalid}
            className={dock.tabRename()}
        >
            <Field.Row className={dock.tabRenameFrame()}>
                <Input
                    ref={input}
                    aria-label={`Rename ${node.label}`}
                    {...props}
                    value={value}
                    className={cn(dock.tabRenameInput(), className)}
                    onChange={(event) => {
                        setValue(event.target.value);
                        setInvalid(false);
                        onChange?.(event);
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (event.defaultPrevented) return;
                        if (event.key === "Enter") {
                            event.preventDefault();
                            if (commit()) close(true);
                        } else if (event.key === "Escape") {
                            event.preventDefault();
                            close(true);
                        }
                    }}
                    onBlur={(event) => {
                        onBlur?.(event);
                        if (settled.current) return;
                        // a refused name is dropped when the field is left
                        commit();
                        close(false);
                    }}
                />
            </Field.Row>
        </Field.Root>
    );
}

// Pops the selected tab out into a window and, in a window, docks it back.
// The primitive renders nothing when neither is possible; here it renders a
// Clickable whose name and icon follow its mode.
function PopoutTrigger<T extends DockableTypes = AnyTypes>({
    render,
    ...props
}: PopoutTriggerProps<T>) {
    return (
        <DockablePrimitive.PopoutTrigger<T>
            data-slot="dockable-popout-button"
            render={
                render ??
                ((button, state) => (
                    <Clickable.Button
                        variant="icon"
                        size="sm"
                        shape="square"
                        {...button}
                        aria-label={
                            button["aria-label"] ??
                            (state.mode === "dock" ? "Dock back" : "Pop out")
                        }
                    >
                        {button.children ??
                            (state.mode === "dock" ? (
                                <ArrowDownToLineIcon
                                    className={iconSize.buttonSm}
                                />
                            ) : (
                                <SquareArrowOutUpRightIcon
                                    className={iconSize.buttonSm}
                                />
                            ))}
                    </Clickable.Button>
                ))
            }
            {...props}
        />
    );
}

// The button that lists the tabs that do not fit. The primitive renders it
// only while tabs are hidden and reserves its width in the strip; it shows
// how many.
function TabOverflowTrigger<T extends DockableTypes = AnyTypes>({
    render,
    ...props
}: TabOverflowTriggerProps<T>) {
    return (
        <DockablePrimitive.TabOverflowTrigger<T>
            data-slot="dockable-tab-overflow-trigger"
            render={
                render ??
                ((button, state) => (
                    <Clickable.Button
                        variant="ghost"
                        size="sm"
                        {...button}
                        aria-label={
                            button["aria-label"] ??
                            `${state.hiddenTabs.length} more tabs`
                        }
                    >
                        {button.children ?? (
                            <>
                                {state.hiddenTabs.length}
                                <ChevronDownIcon
                                    className={iconSize.buttonSm}
                                />
                            </>
                        )}
                    </Clickable.Button>
                ))
            }
            {...props}
        />
    );
}

// The overflow trigger as a DropdownMenu of the hidden tabs, of a tabset or
// a border (`node`). Choosing one runs `tab.select`, which brings it into the
// strip.
function TabOverflowMenu<T extends DockableTypes = AnyTypes>({
    node,
    ...props
}: Omit<TabOverflowTriggerProps<T>, "render"> & { node: TabContainer<T> }) {
    const { model } = useDockable<T>();
    const { hiddenTabs } = useTabOverflow(node);
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger
                render={<TabOverflowTrigger<T> {...props} />}
            />
            <DropdownMenu.Content align="end">
                {hiddenTabs.map((tab) => (
                    <DropdownMenu.Item
                        key={tab.id}
                        onClick={() =>
                            model.run("tab.select", { tabId: tab.id })
                        }
                    >
                        <span className={dock.tabLabel()}>{tab.label}</span>
                    </DropdownMenu.Item>
                ))}
            </DropdownMenu.Content>
        </DropdownMenu.Root>
    );
}

// The frame that places the borders around the main layout: structural, it
// only defaults each border's panel area to the styled one.
function Borders<T extends DockableTypes = AnyTypes>({
    renderContent = (border) => <BorderContent node={border} />,
    ...props
}: BordersProps<T>) {
    return (
        <DockablePrimitive.Borders renderContent={renderContent} {...props} />
    );
}

// Structural or behavioural only — no look to add: the panel layer and the
// drag and drop helpers the app gives its own look.
const { Panels, DragGroup, DragSource, DropZone } = DockablePrimitive;

export {
    Border,
    BorderContent,
    Borders,
    DragGroup,
    DragSource,
    DropIndicator,
    DropZone,
    EdgeIndicator,
    MaximizeTrigger,
    Panel,
    Panels,
    Popout,
    PopoutTrigger,
    Root,
    Row,
    Splitter,
    Tab,
    TabClose,
    TabLabel,
    TabList,
    TabOverflowMenu,
    TabOverflowTrigger,
    TabRename,
    TabSet,
    TabSetActions,
    TabSetContent,
    TabSetHeader,
};
