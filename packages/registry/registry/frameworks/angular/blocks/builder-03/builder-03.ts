import {
    afterNextRender,
    Component,
    computed,
    ElementRef,
    effect,
    Injector,
    inject,
    input,
} from "@angular/core";
import {
    createModel,
    injectModelState,
    MAIN_LAYOUT,
    type TabOf,
} from "@fragiola/dockable-angular";
import {
    LucideDynamicIcon,
    LucideFolderTree,
    type LucideIcon,
    LucidePanelRight,
    LucideTerminal,
} from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import { ConsoleOutput } from "#/blocks/builder-03/components/console-output";
import { Explorer } from "#/blocks/builder-03/components/explorer";
import { FileEditor } from "#/blocks/builder-03/components/file-editor";
import { PropertiesPanel } from "#/blocks/builder-03/components/properties-panel";
import { injectWide } from "#/blocks/builder-03/components/use-wide";
import {
    BORDERS,
    type DockTypes,
    FILES,
    fileTab,
    WORKSPACE,
} from "#/blocks/builder-03/data";
import { cn } from "#/lib/cn";
import { DOCKABLE } from "#/ui/dockable";
import { Toggle } from "#/ui/toggle";

type Panel = keyof typeof BORDERS;

const PANELS: { panel: Panel; label: string; icon: LucideIcon }[] = [
    { panel: "explorer", label: "Explorer", icon: LucideFolderTree },
    { panel: "properties", label: "Properties", icon: LucidePanelRight },
    { panel: "console", label: "Console", icon: LucideTerminal },
];

// Builder 03 — a workspace on Dockable: the project's files in a Tree
// explorer (a start border) that opens each one as an editor tab, editor
// tabs to move, split (drag one to a tabset's edge) and close, a
// properties panel (an end border) that follows the active tab, and a
// console (a bottom border). The toolbar's toggles open and close each
// border, as its own tab in the border's strip does. Below 900px of its
// own width the borders open over the editor and start closed, so the
// editor keeps the width; opening a file from the explorer there closes
// it again.
//
// The layout is the package's model, created once from `WORKSPACE`; save
// it with `model.get("layout-json")`, which is the app's call.
//
// A component on the consumer's element (`<div fuiBuilder03>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

function sameOpen(a: Record<Panel, boolean>, b: Record<Panel, boolean>) {
    return (
        a.explorer === b.explorer &&
        a.properties === b.properties &&
        a.console === b.console
    );
}

// The docking layout, from Template.Simple: tabs, splitters, the borders
// and the drop indicator. Popouts are off: a block ships no host page.
@Component({
    selector: "[fuiBuilder03]",
    imports: [
        TEXT,
        DOCKABLE,
        Toggle,
        LucideDynamicIcon,
        ConsoleOutput,
        Explorer,
        FileEditor,
        PropertiesPanel,
    ],
    host: { "[class]": "classes()" },
    template: `
        <header [class]="header">
            <div [class]="heading">
                <h1 fuiTextHeading [class]="titleClass">Workspace</h1>
                <p aria-live="polite" [class]="path">{{ activePath() }}</p>
            </div>
            <div [class]="toggles">
                @for (entry of panels; track entry.panel) {
                    <button fuiToggle size="sm" [pressed]="open()[entry.panel]" (pressedChange)="setOpen(entry.panel, $event)">
                        <svg [lucideIcon]="entry.icon" aria-hidden="true"></svg>{{ entry.label }}
                    </button>
                }
            </div>
        </header>
        <div fuiDockableTemplateSimple [model]="model" [supportsPopout]="false" [class]="workspace">
            <ng-template let-tab>
                @switch (tab.component) {
                    @case ("file") {
                        <div fuiFileEditor [fileId]="fileOf(tab)"></div>
                    }
                    @case ("explorer") {
                        <div fuiExplorer [activeFileId]="activeFileId()" (open)="openFile($event)"></div>
                    }
                    @case ("properties") {
                        <div fuiPropertiesPanel [fileId]="activeFileId()" [openCount]="openCount()"></div>
                    }
                    @case ("console") {
                        <pre fuiConsoleOutput></pre>
                    }
                }
            </ng-template>
        </div>
    `,
})
export class Builder03 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3";
    protected readonly heading = "flex min-w-0 flex-1 basis-40 flex-col";
    protected readonly titleClass = "text-lg";
    protected readonly path =
        "min-h-5 font-mono text-xs leading-5 break-all text-palette-accent/85";
    protected readonly toggles = "flex flex-wrap items-center gap-1";
    protected readonly workspace = "min-h-0 flex-1";
    protected readonly panels = PANELS;

    protected readonly model = createModel<DockTypes>(WORKSPACE);
    private readonly wide = injectWide(900);
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);

    // The tab in front of the active tabset, or of the first one before a
    // tabset was ever activated.
    private readonly active = injectModelState<
        DockTypes,
        TabOf<DockTypes> | undefined
    >(
        (_state, m) => {
            const tabset = m.get("default-tabset", {});
            return tabset
                ? m.get("selected-tab-by", { tabsetId: tabset.id })
                : undefined;
        },
        { model: this.model },
    );
    protected readonly activeFileId = computed(() => {
        const active = this.active();
        return active?.component === "file" ? active.data.fileId : undefined;
    });
    protected readonly activePath = computed(() => {
        const id = this.activeFileId();
        return id ? FILES[id]?.path : "No file open";
    });
    protected readonly openCount = injectModelState<DockTypes, number>(
        (_state, m) =>
            m.get("all-tabs").filter((tab) => tab.component === "file").length,
        { model: this.model },
    );
    protected readonly open = injectModelState<
        DockTypes,
        Record<Panel, boolean>
    >(
        (_state, m) => ({
            explorer: m.is("border-open", { borderId: BORDERS.explorer }),
            properties: m.is("border-open", { borderId: BORDERS.properties }),
            console: m.is("border-open", { borderId: BORDERS.console }),
        }),
        { model: this.model, isEqual: sameOpen },
    );

    constructor() {
        // Docked and open on a wide workspace; over the editor and closed
        // on a narrow one.
        effect(() => {
            const wide = this.wide();
            this.model.run("batch", {
                commands: [BORDERS.explorer, BORDERS.properties].map(
                    (borderId) => ({
                        command: "border.configure" as const,
                        payload: {
                            borderId,
                            mode: wide
                                ? ("docked" as const)
                                : ("overlay" as const),
                            open: wide,
                        },
                    }),
                ),
            });
        });
    }

    /** A file tab's file (the template's tab is the layout's, untyped). */
    protected fileOf(tab: TabOf<DockTypes>): string {
        return tab.component === "file" ? tab.data.fileId : "";
    }

    protected setOpen(panel: Panel, next: boolean) {
        this.model.run("border.configure", {
            borderId: BORDERS[panel],
            open: next,
        });
    }

    protected openFile(fileId: string) {
        const model = this.model;
        const tab = model
            .get("all-tabs")
            .find(
                (each) =>
                    each.component === "file" && each.data.fileId === fileId,
            );
        if (tab) model.run("tab.select", { tabId: tab.id });
        else {
            const to =
                model.get("default-tabset", {})?.id ??
                model.get("root-row", {})?.id ??
                MAIN_LAYOUT;
            model.run("tab.add", { ...fileTab(fileId), to, select: true });
        }
        if (!this.wide()) {
            model.run("border.configure", {
                borderId: BORDERS.explorer,
                open: false,
            });
            // The explorer the focus was in is gone: it goes to the file's
            // tab, in front of the editor, once the change has rendered.
            afterNextRender(
                () =>
                    this.host.nativeElement
                        .querySelector<HTMLElement>(
                            "[data-slot=dockable-tab][aria-selected=true]",
                        )
                        ?.focus(),
                { injector: this.injector },
            );
        }
    }
}
