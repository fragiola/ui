"use client";

import { DownloadIcon, FileIcon, InfoIcon, Trash2Icon } from "lucide-react";
import { useId } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import {
    formatDate,
    formatSize,
    KIND_ICONS,
} from "#/blocks/data-02/components/file-list";
import {
    type FileEntry,
    fileLink,
    folderLabel,
    folderPath,
} from "#/blocks/data-02/data";
import { Clipboard } from "#/ui/clipboard";
import { Empty } from "#/ui/empty";
import { FeaturedIcon } from "#/ui/featured-icon";

// The selected file: its kind's icon, its name, then its type, size, date
// and folder, its share link to copy (a Clipboard), and what can be done
// with it. Nothing selected, it says how to select one.
export function FileDetails({
    file,
    folder,
    onDownload,
    onDelete,
}: {
    file: FileEntry | null;
    folder: string;
    onDownload: (file: FileEntry) => void;
    onDelete: (file: FileEntry) => void;
}) {
    const id = useId();
    if (!file) {
        return (
            <Empty.Root>
                <Empty.Header>
                    <Empty.Icon>
                        <InfoIcon />
                    </Empty.Icon>
                    <Empty.Title>No file selected</Empty.Title>
                    <Empty.Description>
                        Select a file to see its details.
                    </Empty.Description>
                </Empty.Header>
            </Empty.Root>
        );
    }
    const Icon = KIND_ICONS[file.kind] ?? FileIcon;
    const facts = [
        ["Type", file.kind.charAt(0).toUpperCase() + file.kind.slice(1)],
        ["Size", formatSize(file.size)],
        ["Modified", formatDate(file.modified)],
        ["Location", folderPath(folder).map(folderLabel).join(" / ")],
    ];
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-3 text-center">
                <FeaturedIcon className="size-14">
                    <Icon />
                </FeaturedIcon>
                <p className="break-words font-medium">{file.name}</p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                {facts.map(([term, value]) => (
                    <div key={term} className="contents">
                        <dt className="text-palette-accent/85">{term}</dt>
                        <dd className="min-w-0 break-words">{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="flex flex-col gap-2">
                <Text.Label htmlFor={`${id}-link`}>Share link</Text.Label>
                <Clipboard.Template.Simple
                    id={`${id}-link`}
                    value={fileLink(file)}
                    announcement="Link copied"
                />
            </div>
            <div className="flex flex-wrap gap-2">
                <Clickable.Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDownload(file)}
                >
                    <DownloadIcon />
                    Download
                </Clickable.Button>
                <Clickable.Button
                    variant="outline"
                    size="sm"
                    className="palette-danger"
                    onClick={() => onDelete(file)}
                >
                    <Trash2Icon />
                    Delete
                </Clickable.Button>
            </div>
        </div>
    );
}
