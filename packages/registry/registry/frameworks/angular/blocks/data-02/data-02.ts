import { NgTemplateOutlet } from "@angular/common";
import {
    afterRenderEffect,
    Component,
    computed,
    ElementRef,
    inject,
    input,
    signal,
} from "@angular/core";
import {
    LucideArrowLeft,
    LucideCircleCheck,
    LucideFolderTree,
    LucideLayoutGrid,
    LucideList,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { FileDetails } from "#/blocks/data-02/components/file-details";
import type { View } from "#/blocks/data-02/components/file-format";
import { FileList } from "#/blocks/data-02/components/file-list";
import { FolderBreadcrumb } from "#/blocks/data-02/components/folder-breadcrumb";
import { FolderTree } from "#/blocks/data-02/components/folder-tree";
import { injectNarrow } from "#/blocks/data-02/components/use-narrow";
import {
    FILES,
    type FileEntry,
    FOLDERS,
    fileLink,
    folderLabel,
    folderPath,
    ROOT_FOLDER,
    uploadFiles,
} from "#/blocks/data-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { DROP_ZONE } from "#/ui/drop-zone";
import { SPLITTER } from "#/ui/splitter";
import { createToastManager, TOAST } from "#/ui/toast";
import { Toggle } from "#/ui/toggle";
import { ToggleGroup } from "#/ui/toggle-group";
import { TOOLTIP } from "#/ui/tooltip";

// Data 02 — a file manager: the folders in a Tree, the folder's files as a
// list or a grid with a drop zone above them, and the selected file's
// details, in three panes of a Splitter (drag a rule, or Tab onto it and
// use the arrows; the folders and the details collapse). The breadcrumb
// follows the folder and goes back up. Narrower than 720px the panes
// become one view at a time, with a way back. Everything runs on the
// fixtures in `data.ts`; an upload ends in a toast.
//
// A component on the consumer's element (`<div fuiData02>`), the block's
// root, whose width it measures; its one input is `class`, the palette
// channel (`palette-surface-blue`). The block's toasts are its own queue,
// given to its Provider (React's FileManager sits inside the Provider and
// reads it with `useToastManager`). The three panes are templates, written
// once and rendered in the one view (narrow) or in the Splitter's panels.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Pane = "files" | "folders" | "details";

/** React's useId: the panes' heading ids, per block. */
let ids = 0;

@Component({
    selector: "[fuiData02]",
    // TOOLTIP after Toggle: on the trigger they share, the later part's
    // data-slot is the element's, and React's is the outermost trigger's.
    imports: [
        NgTemplateOutlet,
        LucideArrowLeft,
        LucideFolderTree,
        LucideLayoutGrid,
        LucideList,
        CLICKABLE,
        TEXT,
        TOAST,
        DROP_ZONE,
        SPLITTER,
        Toggle,
        ToggleGroup,
        TOOLTIP,
        FileDetails,
        FileList,
        FolderBreadcrumb,
        FolderTree,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <ng-template #foldersPane>
                <nav [attr.aria-labelledby]="titles.folders" [class]="paneClass">
                    @if (narrow()) {
                        <button fuiClickableButton variant="ghost" size="sm" [class]="back" (click)="go('files')">
                            <svg lucideArrowLeft [class]="mirror"></svg>
                            Files
                        </button>
                    }
                    <h2 fuiTextHeading [id]="titles.folders" tabindex="-1" [class]="paneHeading">Folders</h2>
                    <div
                        fuiFolderTree
                        [folder]="folder()"
                        [expanded]="expanded()"
                        (folderChange)="openFolder($event)"
                        (expandedChange)="expanded.set($event)"
                    ></div>
                </nav>
            </ng-template>
            <ng-template #filesPane>
                <section [attr.aria-labelledby]="titles.files" [class]="filesClass">
                    <div [class]="toolbar">
                        @if (narrow()) {
                            <button fuiClickableButton variant="outline" size="sm" (click)="go('folders')">
                                <svg lucideFolderTree></svg>
                                Folders
                            </button>
                        }
                        <h2 fuiTextHeading [id]="titles.files" tabindex="-1" [class]="filesHeading">{{ label(folder()) }}</h2>
                        <ng-container fuiTooltipProvider>
                            <div fuiToggleGroup aria-label="View" [value]="[view()]" (valueChange)="changeView($event)">
                                <ng-container fuiTooltipRoot>
                                    <button fuiToggle fuiTooltipTrigger value="list" shape="square" aria-label="List">
                                        <svg lucideList></svg>
                                    </button>
                                    <ng-template fuiTooltipContent>List view</ng-template>
                                </ng-container>
                                <ng-container fuiTooltipRoot>
                                    <button fuiToggle fuiTooltipTrigger value="grid" shape="square" aria-label="Grid">
                                        <svg lucideLayoutGrid></svg>
                                    </button>
                                    <ng-template fuiTooltipContent>Grid view</ng-template>
                                </ng-container>
                            </div>
                        </ng-container>
                    </div>
                    <div
                        fuiDropZoneTemplateSimple
                        hint="Any file type"
                        [announcement]="announce"
                        (fileDrop)="upload($event.acceptedFiles)"
                    >
                        Drop files here or click to upload
                    </div>
                    <div
                        fuiFileList
                        [folder]="folder()"
                        [files]="shown()"
                        [view]="view()"
                        [selected]="selectedId()"
                        (openFolder)="openFolder($event, true)"
                        (selectFile)="selectFile($event)"
                        (download)="download($event)"
                        (copyLink)="copyLink($event)"
                        (delete)="removeFile($event)"
                    ></div>
                </section>
            </ng-template>
            <ng-template #detailsPane>
                <aside [attr.aria-labelledby]="titles.details" [class]="paneClass">
                    @if (narrow()) {
                        <button fuiClickableButton variant="ghost" size="sm" [class]="back" (click)="go('files')">
                            <svg lucideArrowLeft [class]="mirror"></svg>
                            {{ label(folder()) }}
                        </button>
                    }
                    <h2 fuiTextHeading [id]="titles.details" tabindex="-1" [class]="paneHeading">Details</h2>
                    <div
                        fuiFileDetails
                        [file]="selected()"
                        [folder]="folder()"
                        (download)="download($event)"
                        (delete)="removeFile($event)"
                    ></div>
                </aside>
            </ng-template>

            <header [class]="header">
                <h1 fuiTextHeading>Files</h1>
                <div fuiFolderBreadcrumb [folder]="folder()" (folderChange)="openFolder($event, true)"></div>
            </header>
            @if (narrow()) {
                <div [class]="single">
                    @switch (pane()) {
                        @case ("folders") {
                            <ng-container [ngTemplateOutlet]="foldersPane" />
                        }
                        @case ("details") {
                            <ng-container [ngTemplateOutlet]="detailsPane" />
                        }
                        @default {
                            <ng-container [ngTemplateOutlet]="filesPane" />
                        }
                    }
                </div>
            } @else {
                <div [class]="frame">
                    <div fuiSplitterGroup [class]="fill">
                        <div fuiSplitterPanel defaultSize="14rem" minSize="10rem" collapsible>
                            <div [class]="scroll"><ng-container [ngTemplateOutlet]="foldersPane" /></div>
                        </div>
                        <div fuiSplitterSeparator aria-label="Resize the folders"><span fuiSplitterGrip></span></div>
                        <div fuiSplitterPanel minSize="30%">
                            <div [class]="scroll"><ng-container [ngTemplateOutlet]="filesPane" /></div>
                        </div>
                        <div fuiSplitterSeparator aria-label="Resize the details"><span fuiSplitterGrip></span></div>
                        <div fuiSplitterPanel defaultSize="15rem" minSize="12rem" collapsible>
                            <div [class]="scroll"><ng-container [ngTemplateOutlet]="detailsPane" /></div>
                        </div>
                    </div>
                </div>
            }
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Data02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header = "flex flex-col gap-1";
    protected readonly single = "min-h-0 flex-1 overflow-y-auto";
    protected readonly frame = foundation.panel({
        class: "flex min-h-0 flex-1 overflow-hidden",
    });
    protected readonly fill = "h-full w-full";
    protected readonly scroll = "h-full overflow-y-auto p-3";
    protected readonly paneClass = "flex flex-col gap-3";
    protected readonly paneHeading = "text-base outline-none";
    protected readonly filesClass = "@container flex flex-col gap-3";
    protected readonly toolbar = "flex flex-wrap items-center gap-2";
    protected readonly filesHeading = "me-auto text-base outline-none";
    protected readonly back = "self-start";
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly label = folderLabel;

    // Untyped: the Provider's [toastManager] takes a ToastManager<unknown>,
    // which a createToastManager<ToastData>() is not assignable to.
    protected readonly toasts = createToastManager();
    readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    protected readonly narrow = injectNarrow(720);
    readonly #id = `data-02-${ids++}`;
    protected readonly titles: Record<Pane, string> = {
        files: `${this.#id}-files`,
        folders: `${this.#id}-folders`,
        details: `${this.#id}-details`,
    };
    protected readonly folder = signal(ROOT_FOLDER);
    protected readonly expanded = signal<string[]>([
        ...(FOLDERS.expandedItemIds ?? []),
    ]);
    protected readonly files = signal(FILES);
    protected readonly view = signal<View>("list");
    protected readonly selectedId = signal<string | null>(null);
    // Narrow, the one pane shown; its heading takes the focus when it
    // changes, so the keyboard lands on the new view.
    protected readonly pane = signal<Pane>("files");
    // A heading to focus after the next render: a new narrow view, or a
    // pane whose focused control just went away (a folder opened from the
    // list or the breadcrumb, a deleted file).
    private readonly focusing = signal<{ pane: Pane } | null>(null);

    protected readonly shown = computed(
        () => this.files()[this.folder()] ?? [],
    );
    protected readonly selected = computed(
        () =>
            this.shown().find((file) => file.id === this.selectedId()) ?? null,
    );
    protected readonly announce = ({
        acceptedFiles,
    }: {
        acceptedFiles: readonly File[];
    }) => `${acceptedFiles.length} uploaded to ${folderLabel(this.folder())}`;

    constructor() {
        afterRenderEffect(() => {
            const target = this.focusing();
            if (!target) return;
            this.#host
                .querySelector<HTMLElement>(
                    `[id="${this.titles[target.pane]}"]`,
                )
                ?.focus();
        });
    }

    private focus(target: Pane): void {
        this.focusing.set({ pane: target });
    }

    protected go(next: Pane): void {
        this.pane.set(next);
        if (this.narrow()) this.focus(next);
    }

    private done(title: string, description: string): void {
        this.toasts.add({
            title,
            description,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    protected openFolder(next: string, refocus = false): void {
        this.folder.set(next);
        this.selectedId.set(null);
        // Its parents open in the tree, so the selected folder is in view.
        const parents = folderPath(next).slice(0, -1);
        this.expanded.update((current) => [
            ...current,
            ...parents.filter((id) => !current.includes(id)),
        ]);
        this.go("files");
        if (refocus) this.focus("files");
    }

    protected selectFile(file: FileEntry): void {
        this.selectedId.set(file.id);
        if (this.narrow()) this.go("details");
    }

    protected changeView(next: readonly unknown[]): void {
        const value = next[0];
        if (value === "list" || value === "grid") this.view.set(value);
    }

    protected async upload(accepted: readonly File[]): Promise<void> {
        if (accepted.length === 0) return;
        // The folder the files were dropped in, even if another opens meanwhile.
        const target = this.folder();
        const made = await uploadFiles(accepted);
        this.files.update((all) => ({
            ...all,
            [target]: [...(all[target] ?? []), ...made],
        }));
        this.done(
            made.length === 1 ? "File uploaded" : "Files uploaded",
            `${made.length === 1 ? made[0]?.name : `${made.length} files`} added to ${folderLabel(target)}.`,
        );
    }

    protected download(file: FileEntry): void {
        this.done("Download started", `${file.name} is on its way.`);
    }

    // The context menu's copy: the details pane copies through its
    // Clipboard; a menu item writes the link itself.
    protected async copyLink(file: FileEntry): Promise<void> {
        try {
            await navigator.clipboard.writeText(fileLink(file));
            this.done(
                "Link copied",
                `The link to ${file.name} is on your clipboard.`,
            );
        } catch {
            this.toasts.add({
                title: "The link was not copied",
                description: "Copy it from the file's details instead.",
            });
        }
    }

    protected removeFile(file: FileEntry): void {
        const folder = this.folder();
        this.files.update((all) => ({
            ...all,
            [folder]: (all[folder] ?? []).filter((one) => one.id !== file.id),
        }));
        this.selectedId.set(null);
        this.go("files");
        this.focus("files");
        this.done("File deleted", `${file.name} was removed.`);
    }
}
