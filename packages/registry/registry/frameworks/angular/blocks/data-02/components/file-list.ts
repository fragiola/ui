import { Component, computed, input, output } from "@angular/core";
import {
    LucideDownload,
    LucideDynamicIcon,
    LucideFile,
    LucideFolder,
    type LucideIconInput,
    LucideInfo,
    LucideLink,
    LucideTrash2,
} from "@lucide/angular";
import {
    formatDate,
    formatSize,
    KIND_ICONS,
    type View,
} from "#/blocks/data-02/components/file-format";
import { type FileEntry, folderLabel, subfolders } from "#/blocks/data-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { CONTEXT_MENU } from "#/ui/context-menu";
import { EMPTY } from "#/ui/empty";

// An entry: a pressable row (list) or tile (grid). A folder opens; a file
// is selected and shown in the details. The selected file is the set's
// `current` one.
const entry = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-start text-sm transition-colors duration-150",
);

// The folder's contents: its folders first, then its files, as a list
// (name, size, date) or a grid of tiles. Both are lists of buttons in the
// tab order; nothing in them needs the arrows. A file's Context Menu
// (right-click, a long press, or Shift+F10) holds what the details pane
// offers: show the details, download, copy the link, delete. React's
// callbacks are outputs (`openFolder`, `selectFile`, `download`,
// `copyLink`, `delete`). A component that renders the list, or the empty
// state (`contents`).
@Component({
    selector: "[fuiFileList]",
    imports: [
        CONTEXT_MENU,
        EMPTY,
        LucideDownload,
        LucideDynamicIcon,
        LucideFolder,
        LucideInfo,
        LucideLink,
        LucideTrash2,
    ],
    host: { class: "contents" },
    template: `
        @if (folders().length + files().length === 0) {
            <div fuiEmptyRoot>
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon>
                        <svg lucideFolder></svg>
                    </span>
                    <h3 fuiEmptyTitle>This folder is empty</h3>
                    <p fuiEmptyDescription>Drop files above to add them here.</p>
                </div>
            </div>
        } @else {
            <ul [attr.aria-label]="'Contents of ' + label(folder())" [class]="listClass()">
                @for (id of folders(); track id) {
                    <li>
                        <button type="button" [class]="entryClass()" (click)="openFolder.emit(id)">
                            <svg lucideFolder aria-hidden="true" [class]="iconClass()"></svg>
                            <span [class]="folderName">{{ label(id) }}</span>
                            @if (!grid()) {
                                <span [class]="muted">Folder</span>
                            }
                        </button>
                    </li>
                }
                @for (file of files(); track file.id) {
                    <li>
                        <ng-container fuiContextMenuRoot>
                            <button
                                fuiContextMenuTrigger
                                type="button"
                                [attr.aria-current]="file.id === selected() || null"
                                [class]="entryClass()"
                                (click)="selectFile.emit(file)"
                            >
                                <svg [lucideIcon]="iconOf(file)" aria-hidden="true" [class]="iconClass()"></svg>
                                <span [class]="fileName()">{{ file.name }}</span>
                                @if (!grid()) {
                                    <span [class]="size">{{ formatSize(file.size) }}</span>
                                    <span [class]="date">{{ formatDate(file.modified) }}</span>
                                }
                            </button>
                            <ng-template fuiContextMenuContent>
                                <div fuiContextMenuItem (click)="selectFile.emit(file)">
                                    <svg lucideInfo></svg>
                                    Show details
                                </div>
                                <div fuiContextMenuItem (click)="download.emit(file)">
                                    <svg lucideDownload></svg>
                                    Download
                                </div>
                                <div fuiContextMenuItem (click)="copyLink.emit(file)">
                                    <svg lucideLink></svg>
                                    Copy link
                                </div>
                                <div fuiContextMenuSeparator></div>
                                <div fuiContextMenuItem [class]="danger" (click)="delete.emit(file)">
                                    <svg lucideTrash2></svg>
                                    Delete
                                </div>
                            </ng-template>
                        </ng-container>
                    </li>
                }
            </ul>
        }
    `,
})
export class FileList {
    readonly folder = input.required<string>();
    readonly files = input.required<readonly FileEntry[]>();
    readonly view = input.required<View>();
    readonly selected = input.required<string | null>();
    readonly openFolder = output<string>();
    readonly selectFile = output<FileEntry>();
    readonly download = output<FileEntry>();
    readonly copyLink = output<FileEntry>();
    readonly delete = output<FileEntry>();

    protected readonly label = folderLabel;
    protected readonly formatSize = formatSize;
    protected readonly formatDate = formatDate;
    protected readonly folderName = "min-w-0 flex-1 break-words font-medium";
    protected readonly muted = "text-palette-accent/85";
    protected readonly size = "shrink-0 text-palette-accent/85 tabular-nums";
    protected readonly date =
        "hidden w-28 shrink-0 text-end text-palette-accent/85 @md:block";
    protected readonly danger = "palette-danger";
    protected readonly folders = computed(() => subfolders(this.folder()));
    protected readonly grid = computed(() => this.view() === "grid");
    protected readonly listClass = computed(() =>
        this.grid()
            ? "grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2"
            : "flex flex-col",
    );
    protected readonly entryClass = computed(() =>
        cn(entry, this.grid() && "flex-col py-4"),
    );
    protected readonly iconClass = computed(() =>
        cn(
            "shrink-0 text-palette-accent/85",
            this.grid() ? "size-8" : "size-icon",
        ),
    );
    protected readonly fileName = computed(() =>
        cn("min-w-0 flex-1 break-words", this.grid() && "text-center"),
    );

    protected iconOf(file: FileEntry): LucideIconInput {
        return KIND_ICONS[file.kind] ?? LucideFile;
    }
}
