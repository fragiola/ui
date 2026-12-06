"use client";

import {
    DownloadIcon,
    FileArchiveIcon,
    FileCodeIcon,
    FileIcon,
    FileImageIcon,
    FileSpreadsheetIcon,
    FileTextIcon,
    FolderIcon,
    InfoIcon,
    LinkIcon,
    type LucideIcon,
    Trash2Icon,
} from "lucide-react";
import {
    type FileEntry,
    type FileKind,
    folderLabel,
    subfolders,
} from "#/blocks/data-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { ContextMenu } from "#/ui/context-menu";
import { Empty } from "#/ui/empty";

export type View = "list" | "grid";

export const KIND_ICONS: Record<FileKind, LucideIcon> = {
    image: FileImageIcon,
    document: FileTextIcon,
    sheet: FileSpreadsheetIcon,
    archive: FileArchiveIcon,
    code: FileCodeIcon,
};

const bytes = new Intl.NumberFormat("en", {
    notation: "compact",
    style: "unit",
    unit: "byte",
    unitDisplay: "narrow",
});
const day = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

/** A size in words: "182KB", "2.3MB". */
export const formatSize = (size: number) => `${bytes.format(size)}`;
/** A date in words: "Nov 18, 2026". */
export const formatDate = (iso: string) =>
    day.format(new Date(`${iso}T12:00:00`));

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
// offers: show the details, download, copy the link, delete.
export function FileList({
    folder,
    files,
    view,
    selected,
    onOpenFolder,
    onSelectFile,
    onDownload,
    onCopyLink,
    onDelete,
}: {
    folder: string;
    files: readonly FileEntry[];
    view: View;
    selected: string | null;
    onOpenFolder: (folder: string) => void;
    onSelectFile: (file: FileEntry) => void;
    onDownload: (file: FileEntry) => void;
    onCopyLink: (file: FileEntry) => void;
    onDelete: (file: FileEntry) => void;
}) {
    const folders = subfolders(folder);
    if (folders.length + files.length === 0) {
        return (
            <Empty.Root>
                <Empty.Header>
                    <Empty.Icon>
                        <FolderIcon />
                    </Empty.Icon>
                    <Empty.Title>This folder is empty</Empty.Title>
                    <Empty.Description>
                        Drop files above to add them here.
                    </Empty.Description>
                </Empty.Header>
            </Empty.Root>
        );
    }
    const grid = view === "grid";
    return (
        <ul
            aria-label={`Contents of ${folderLabel(folder)}`}
            className={
                grid
                    ? "grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2"
                    : "flex flex-col"
            }
        >
            {folders.map((id) => (
                <li key={id}>
                    <button
                        type="button"
                        className={cn(entry, grid && "flex-col py-4")}
                        onClick={() => onOpenFolder(id)}
                    >
                        <FolderIcon
                            aria-hidden="true"
                            className={cn(
                                "shrink-0 text-palette-accent/85",
                                grid ? "size-8" : "size-icon",
                            )}
                        />
                        <span className="min-w-0 flex-1 break-words font-medium">
                            {folderLabel(id)}
                        </span>
                        {!grid && (
                            <span className="text-palette-accent/85">
                                Folder
                            </span>
                        )}
                    </button>
                </li>
            ))}
            {files.map((file) => {
                const Icon = KIND_ICONS[file.kind] ?? FileIcon;
                return (
                    <li key={file.id}>
                        <ContextMenu.Root>
                            <ContextMenu.Trigger
                                render={
                                    <button
                                        type="button"
                                        aria-current={
                                            file.id === selected || undefined
                                        }
                                        className={cn(
                                            entry,
                                            grid && "flex-col py-4",
                                        )}
                                        onClick={() => onSelectFile(file)}
                                    />
                                }
                            >
                                <Icon
                                    aria-hidden="true"
                                    className={cn(
                                        "shrink-0 text-palette-accent/85",
                                        grid ? "size-8" : "size-icon",
                                    )}
                                />
                                <span
                                    className={cn(
                                        "min-w-0 flex-1 break-words",
                                        grid && "text-center",
                                    )}
                                >
                                    {file.name}
                                </span>
                                {!grid && (
                                    <>
                                        <span className="shrink-0 text-palette-accent/85 tabular-nums">
                                            {formatSize(file.size)}
                                        </span>
                                        <span className="hidden w-28 shrink-0 text-end text-palette-accent/85 @md:block">
                                            {formatDate(file.modified)}
                                        </span>
                                    </>
                                )}
                            </ContextMenu.Trigger>
                            <ContextMenu.Content>
                                <ContextMenu.Item
                                    onClick={() => onSelectFile(file)}
                                >
                                    <InfoIcon />
                                    Show details
                                </ContextMenu.Item>
                                <ContextMenu.Item
                                    onClick={() => onDownload(file)}
                                >
                                    <DownloadIcon />
                                    Download
                                </ContextMenu.Item>
                                <ContextMenu.Item
                                    onClick={() => onCopyLink(file)}
                                >
                                    <LinkIcon />
                                    Copy link
                                </ContextMenu.Item>
                                <ContextMenu.Separator />
                                <ContextMenu.Item
                                    className="palette-danger"
                                    onClick={() => onDelete(file)}
                                >
                                    <Trash2Icon />
                                    Delete
                                </ContextMenu.Item>
                            </ContextMenu.Content>
                        </ContextMenu.Root>
                    </li>
                );
            })}
        </ul>
    );
}
