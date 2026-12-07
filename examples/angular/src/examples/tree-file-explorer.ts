import { Component } from "@angular/core";
import {
    type AnnounceEvent,
    createTreeModel,
    type DropTarget,
    type ItemOf,
    injectTreeState,
    type TreeJson,
    type TreeModel,
    veto,
} from "@fragiola/tree-angular";
import { dragAndDrop } from "@fragiola/tree-angular/drag-and-drop";
import { rename } from "@fragiola/tree-angular/rename";
import { selection } from "@fragiola/tree-angular/selection";
import { typeAhead } from "@fragiola/tree-angular/type-ahead";
import {
    LucideFile,
    LucideFileCode,
    LucideFileImage,
    LucideFileJson,
    LucideFileText,
    LucideFolder,
    LucideFolderOpen,
} from "@lucide/angular";
import { TREE } from "#/components/ui/tree";

// A file explorer composed from the parts, for what Template.Simple does not
// do: an icon per kind (a folder opens with its item), a file's size beside
// its name (a description, not part of its name), rename by double click as
// well as F2, and announcements in the app's own words. Select with a click
// (Shift / Ctrl extend) and drag the selection onto a folder, or between two
// rows; press Ctrl+Shift+D to move it with the keyboard. F2 renames; a name
// with "/" is refused. Copy it and change what your app needs.

type Types = { items: { folder: undefined; file: { size: number } } };

const features = [
    selection({ mode: "multiple" }),
    typeAhead(),
    rename(),
    // the drop line starts at the icon: 4 + 8 + 16 + 8 pixels at the
    // default density (the root's and the row's padding, the toggle, a gap)
    dragAndDrop({ indicatorInset: 36 }),
] as const;

const file = (label: string, size: number) =>
    ({ kind: "file", label, data: { size } }) as const;

const json: TreeJson<Types> = {
    version: 1,
    settings: { renamable: true },
    rootItemIds: ["src", "docs", "public", "package", "readme"],
    items: {
        src: {
            kind: "folder",
            label: "src",
            childItemIds: ["components", "app", "main"],
        },
        components: {
            kind: "folder",
            label: "components",
            childItemIds: ["button", "tree-view"],
        },
        button: file("button.tsx", 1840),
        "tree-view": file("tree-view.tsx", 6020),
        app: file("app.tsx", 2480),
        main: file("main.tsx", 310),
        docs: { kind: "folder", label: "docs", childItemIds: ["guide"] },
        guide: file("guide.md", 5120),
        public: {
            kind: "folder",
            label: "public",
            childItemIds: ["logo"],
        },
        logo: file("logo.svg", 920),
        package: file("package.json", 1130),
        readme: file("README.md", 3400),
    },
    expandedItemIds: ["src", "components", "docs"],
};

/** Each explorer's description ids apart from another's (React's useId). */
let explorers = 0;

@Component({
    selector: "example-tree-file-explorer",
    imports: [
        TREE,
        LucideFile,
        LucideFileCode,
        LucideFileImage,
        LucideFileJson,
        LucideFileText,
        LucideFolder,
        LucideFolderOpen,
    ],
    host: { class: "contents" },
    template: `
        <div class="p-4">
            <div
                fuiTreeRoot
                [model]="model"
                [announce]="announce"
                aria-label="Project files"
                class="max-w-sm rounded-lg border border-palette-line"
            >
                <ng-template [fuiTreeItems]="model" let-item>
                    <div
                        [fuiTreeItem]="item"
                        [attr.aria-label]="item.label"
                        [attr.aria-describedby]="item.kind === 'file' ? sizeId(item) : null"
                    >
                        <div fuiTreeItemContent (dblclick)="startRename(item)">
                            <span fuiTreeToggle></span>
                            <!-- a folder opens with its item; a file's icon follows its extension -->
                            @if (item.kind === "folder") {
                                @if (expanded().has(item.id)) {
                                    <svg lucideFolderOpen aria-hidden="true"></svg>
                                } @else {
                                    <svg lucideFolder aria-hidden="true"></svg>
                                }
                            } @else {
                                @switch (icon(item)) {
                                    @case ("code") {
                                        <svg lucideFileCode aria-hidden="true"></svg>
                                    }
                                    @case ("json") {
                                        <svg lucideFileJson aria-hidden="true"></svg>
                                    }
                                    @case ("text") {
                                        <svg lucideFileText aria-hidden="true"></svg>
                                    }
                                    @case ("image") {
                                        <svg lucideFileImage aria-hidden="true"></svg>
                                    }
                                    @default {
                                        <svg lucideFile aria-hidden="true"></svg>
                                    }
                                }
                            }
                            <span fuiTreeLabel>{{ item.label }}</span>
                            <span fuiTreeRename [item]="item"></span>
                            @if (item.kind === "file") {
                                <span [id]="sizeId(item)" class="shrink-0 text-xs tabular-nums">{{
                                    formatSize(item.data.size)
                                }}</span>
                            }
                        </div>
                        <div fuiTreeGroup></div>
                    </div>
                </ng-template>
                <div fuiTreeDropIndicator></div>
                <div fuiTreeLiveRegion></div>
            </div>
        </div>
    `,
})
export default class TreeFileExplorer {
    protected readonly model = createModel();
    protected readonly announce = announcer(this.model);
    readonly #id = `tree-file-explorer-${++explorers}`;
    protected readonly expanded = injectTreeState<Types, ReadonlySet<string>>(
        (state) => new Set(state.expandedItemIds),
        { model: this.model },
    );

    protected startRename(item: ItemOf<Types>): void {
        this.model.run("item.start-rename", { itemId: item.id });
    }

    protected sizeId(item: ItemOf<Types>): string {
        return `${this.#id}-${item.id}-size`;
    }

    protected icon(item: ItemOf<Types>): string | undefined {
        return ICONS[item.label.split(".").pop() ?? ""];
    }

    protected formatSize(bytes: number): string {
        return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
    }
}

function createModel() {
    const created = createTreeModel<Types, typeof features>(json, {
        features,
    });
    created.use((ctx, next) =>
        ctx.command === "item.rename" && ctx.payload.label.includes("/")
            ? veto("A name cannot contain “/”.")
            : next(),
    );
    return created;
}

/** A file's icon by its extension. */
const ICONS: Record<string, string> = {
    ts: "code",
    tsx: "code",
    json: "json",
    md: "text",
    svg: "image",
};

// The package writes no text: every sentence is the app's.
function announcer(model: TreeModel<Types, typeof features>) {
    const label = (itemId: string | null) =>
        itemId === null
            ? "the tree"
            : (model.get("item-by", { id: itemId })?.label ?? itemId);
    const where = (target: DropTarget) =>
        target.position === "inside"
            ? `into ${label(target.itemId)}`
            : `${target.position} ${label(target.itemId)}`;
    const names = (itemIds: readonly string[]) => itemIds.map(label).join(", ");
    return (event: AnnounceEvent): string | undefined => {
        switch (event.type) {
            case "drag-start":
                return event.target
                    ? `Picked up ${names(event.itemIds)}. Drop ${where(event.target)}.`
                    : `Picked up ${names(event.itemIds)}.`;
            case "drag-over":
                return event.target
                    ? `Drop ${where(event.target)}.`
                    : "No place to drop here.";
            case "drop":
                return `Moved ${names(event.itemIds)} ${where(event.target)}.`;
            case "drag-cancel":
                return "Cancelled.";
            default:
                return undefined;
        }
    };
}
