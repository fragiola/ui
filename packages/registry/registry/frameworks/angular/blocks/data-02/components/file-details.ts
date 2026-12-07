import { Component, computed, input, output } from "@angular/core";
import {
    LucideDownload,
    LucideDynamicIcon,
    LucideFile,
    LucideInfo,
    LucideTrash2,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import {
    formatDate,
    formatSize,
    KIND_ICONS,
} from "#/blocks/data-02/components/file-format";
import {
    type FileEntry,
    fileLink,
    folderLabel,
    folderPath,
} from "#/blocks/data-02/data";
import { CLIPBOARD } from "#/ui/clipboard";
import { EMPTY } from "#/ui/empty";
import { FeaturedIcon } from "#/ui/featured-icon";

/** React's useId: the share link's id, per details pane. */
let ids = 0;

// The selected file: its kind's icon, its name, then its type, size, date
// and folder, its share link to copy (a Clipboard), and what can be done
// with it. Nothing selected, it says how to select one. React's callbacks
// are outputs (`download`, `delete`). A component that renders the details,
// or the empty state (`contents`).
@Component({
    selector: "[fuiFileDetails]",
    imports: [
        CLICKABLE,
        TEXT,
        CLIPBOARD,
        EMPTY,
        FeaturedIcon,
        LucideDownload,
        LucideDynamicIcon,
        LucideInfo,
        LucideTrash2,
    ],
    host: { class: "contents" },
    template: `
        @if (file(); as file) {
            <div [class]="column">
                <div [class]="heading">
                    <span fuiFeaturedIcon [class]="featured">
                        <svg [lucideIcon]="icon()"></svg>
                    </span>
                    <p [class]="name">{{ file.name }}</p>
                </div>
                <dl [class]="factsClass">
                    @for (fact of facts(); track fact[0]) {
                        <div [class]="bare">
                            <dt [class]="muted">{{ fact[0] }}</dt>
                            <dd [class]="value">{{ fact[1] }}</dd>
                        </div>
                    }
                </dl>
                <div [class]="share">
                    <label fuiTextLabel [for]="linkId">Share link</label>
                    <div fuiClipboardTemplateSimple [id]="linkId" [value]="link()" announcement="Link copied"></div>
                </div>
                <div [class]="actions">
                    <button fuiClickableButton variant="outline" size="sm" (click)="download.emit(file)">
                        <svg lucideDownload></svg>
                        Download
                    </button>
                    <button fuiClickableButton variant="outline" size="sm" [class]="danger" (click)="delete.emit(file)">
                        <svg lucideTrash2></svg>
                        Delete
                    </button>
                </div>
            </div>
        } @else {
            <div fuiEmptyRoot>
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon>
                        <svg lucideInfo></svg>
                    </span>
                    <h3 fuiEmptyTitle>No file selected</h3>
                    <p fuiEmptyDescription>Select a file to see its details.</p>
                </div>
            </div>
        }
    `,
})
export class FileDetails {
    readonly file = input.required<FileEntry | null>();
    readonly folder = input.required<string>();
    readonly download = output<FileEntry>();
    readonly delete = output<FileEntry>();

    protected readonly linkId = `data-02-link-${ids++}`;
    protected readonly column = "flex flex-col gap-4";
    protected readonly heading = "flex flex-col items-center gap-3 text-center";
    protected readonly featured = "size-14";
    protected readonly name = "break-words font-medium";
    protected readonly factsClass =
        "grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm";
    protected readonly bare = "contents";
    protected readonly muted = "text-palette-accent/85";
    protected readonly value = "min-w-0 break-words";
    protected readonly share = "flex flex-col gap-2";
    protected readonly actions = "flex flex-wrap gap-2";
    protected readonly danger = "palette-danger";

    protected readonly icon = computed(() => {
        const file = this.file();
        return (file && KIND_ICONS[file.kind]) ?? LucideFile;
    });
    protected readonly link = computed(() => {
        const file = this.file();
        return file ? fileLink(file) : "";
    });
    protected readonly facts = computed((): [string, string][] => {
        const file = this.file();
        if (!file) return [];
        return [
            ["Type", file.kind.charAt(0).toUpperCase() + file.kind.slice(1)],
            ["Size", formatSize(file.size)],
            ["Modified", formatDate(file.modified)],
            [
                "Location",
                folderPath(this.folder()).map(folderLabel).join(" / "),
            ],
        ];
    });
}
