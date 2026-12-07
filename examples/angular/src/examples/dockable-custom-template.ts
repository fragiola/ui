import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    contentChild,
    input,
    signal,
    TemplateRef,
} from "@angular/core";
import {
    createModel,
    type LayoutJson,
    type Model,
    type TabOf,
} from "@fragiola/dockable-angular";
import {
    LucideDynamicIcon,
    LucideFileCode,
    LucideFileText,
    LucideFolderTree,
    type LucideIcon,
    LucideSearch,
    LucideTerminal,
} from "@lucide/angular";
import { DOCKABLE } from "#/components/ui/dockable";

// Your own template. When Template.Simple is not the layout you want, write
// the one you want from the same parts — once, in your project — and use it
// as a one-liner everywhere, as Template.Simple is used:
//
//   <Workbench model={model}>{(tab) => <Editor tab={tab} />}</Workbench>
//
// This one is an editor's workbench: an icon on every tab (from its
// component), a start border of tool panels, close buttons and the overflow
// menu, a file renamed in place (F2 on its tab, or a double click: type, then
// Enter to keep the name or Escape to drop it), and no maximize or popout. It is only the parts, assembled: no
// class of its own, so the palette, density and direction reach it as they
// reach Template.Simple. Copy it and change what your app needs.

type Types = {
    tabs: {
        file: { source: string };
        doc: { text: string };
        explorer: undefined;
        search: undefined;
        terminal: undefined;
    };
};

const ICONS: Record<TabOf<Types>["component"], LucideIcon> = {
    file: LucideFileCode,
    doc: LucideFileText,
    explorer: LucideFolderTree,
    search: LucideSearch,
    terminal: LucideTerminal,
};

// ─── The template ───────────────────────────────────────────────────────────

// A file's tab: F2 reaches `(renameRequest)` only when the model allows the
// rename; a double click asks the model the same question. A tool's tab (in
// the border) has an icon and a label only.
@Component({
    selector: "example-workbench",
    imports: [DOCKABLE, LucideDynamicIcon, NgTemplateOutlet],
    host: { class: "contents" },
    template: `
        <div [fuiDockableRoot]="model()" class="h-full">
            <div fuiDockableBorders>
                <ng-template let-border>
                    <div [fuiDockableBorder]="border">
                        <div fuiDockableTabList aria-label="Tools">
                            <ng-template let-tab>
                                <div [fuiDockableTab]="tab">
                                    <svg [lucideIcon]="iconOf(tab)" aria-hidden="true"></svg>
                                    <span fuiDockableTabLabel>{{ tab.label }}</span>
                                </div>
                            </ng-template>
                        </div>
                    </div>
                </ng-template>
                <div fuiDockableRow>
                    <ng-template let-node>
                        @if (node.type === "row") {
                            <div [fuiDockableRow]="node"></div>
                        } @else {
                            <div [fuiDockableTabSet]="node">
                                <div fuiDockableTabSetHeader>
                                    <div fuiDockableTabList aria-label="Open files">
                                        <ng-template let-tab>
                                            <div [fuiDockableTab]="tab" (renameRequest)="rename(tab)" (dblclick)="rename(tab)">
                                                <svg [lucideIcon]="iconOf(tab)" aria-hidden="true"></svg>
                                                @if (renaming() === tab.id) {
                                                    <div fuiDockableTabRename [node]="tab" (done)="renaming.set(undefined)"></div>
                                                } @else {
                                                    <span fuiDockableTabLabel>{{ tab.label }}</span>
                                                }
                                                <div fuiDockableTabClose [node]="tab"></div>
                                            </div>
                                        </ng-template>
                                    </div>
                                    <div fuiDockableTabOverflowMenu [node]="node"></div>
                                </div>
                                <div fuiDockableTabSetContent></div>
                            </div>
                        }
                    </ng-template>
                </div>
            </div>
            <ng-template [fuiDockablePanels]="model()" let-tab>
                <div [fuiDockablePanel]="tab">
                    <ng-container [ngTemplateOutlet]="content()" [ngTemplateOutletContext]="{ $implicit: tab }" />
                </div>
            </ng-template>
            <div fuiDockableDropIndicator></div>
        </div>
    `,
})
class Workbench {
    readonly model = input.required<Model<Types>>();
    protected readonly content = contentChild.required(TemplateRef);
    protected iconOf(tab: TabOf<Types>): LucideIcon {
        return ICONS[tab.component];
    }
    protected readonly renaming = signal<string | undefined>(undefined);

    protected rename(tab: TabOf<Types>): void {
        if (
            this.model().can("tab.rename", {
                tabId: tab.id,
                label: tab.label,
            })
        )
            this.renaming.set(tab.id);
    }
}

// ─── Using it ───────────────────────────────────────────────────────────────

const file = (label: string, source: string) => ({
    component: "file" as const,
    label,
    data: { source },
});

const json: LayoutJson<Types> = {
    version: 1,
    borders: [
        {
            location: "start",
            selected: 0,
            size: 200,
            children: [
                { component: "explorer", label: "Explorer" },
                { component: "search", label: "Search" },
            ],
        },
        {
            location: "bottom",
            size: 120,
            children: [{ component: "terminal", label: "Terminal" }],
        },
    ],
    root: {
        type: "row",
        children: [
            {
                type: "tabset",
                weight: 60,
                children: [
                    file(
                        "app.tsx",
                        "export function App() {\n    return <Layout />;\n}",
                    ),
                    file("store.ts", "export const store = createStore();"),
                ],
            },
            {
                type: "tabset",
                weight: 40,
                children: [
                    {
                        component: "doc",
                        label: "README.md",
                        data: { text: "Run `pnpm dev` and open the app." },
                    },
                ],
            },
        ],
    },
};

const FILES = ["src/app.tsx", "src/store.ts", "README.md"];

@Component({
    selector: "example-dockable-custom-template",
    imports: [Workbench],
    template: `
        <example-workbench [model]="model">
            <ng-template let-tab>
                @switch (tab.component) {
                    @case ("file") {
                        <pre class="p-4 font-mono text-xs leading-relaxed">{{ tab.data.source }}</pre>
                    }
                    @case ("doc") {
                        <p class="p-4 text-palette-accent/85">{{ tab.data.text }}</p>
                    }
                    @case ("explorer") {
                        <ul class="flex flex-col gap-1 p-3 font-mono text-xs text-palette-accent/85">
                            @for (name of files; track name) {
                                <li>{{ name }}</li>
                            }
                        </ul>
                    }
                    @case ("search") {
                        <p class="p-3 text-palette-accent/85">No results yet.</p>
                    }
                    @case ("terminal") {
                        <pre class="p-3 font-mono text-xs text-palette-accent/85">{{ terminal }}</pre>
                    }
                }
            </ng-template>
        </example-workbench>
    `,
})
export default class DockableCustomTemplate {
    protected readonly model = createModel<Types>(json);
    protected readonly files = FILES;
    protected readonly terminal = "$ pnpm dev\nready in 412 ms";
}
