"use client";

import {
    ArrowLeftIcon,
    CircleCheckIcon,
    FolderTreeIcon,
    LayoutGridIcon,
    ListIcon,
} from "lucide-react";
import {
    type ReactNode,
    type RefObject,
    useEffect,
    useId,
    useRef,
    useState,
} from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { FileDetails } from "#/blocks/data-02/components/file-details";
import { FileList, type View } from "#/blocks/data-02/components/file-list";
import { FolderBreadcrumb } from "#/blocks/data-02/components/folder-breadcrumb";
import { FolderTree } from "#/blocks/data-02/components/folder-tree";
import { useNarrow } from "#/blocks/data-02/components/use-narrow";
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
import { DropZone } from "#/ui/drop-zone";
import { Splitter } from "#/ui/splitter";
import { Toast, type ToastData } from "#/ui/toast";
import { Toggle } from "#/ui/toggle";
import { ToggleGroup } from "#/ui/toggle-group";
import { Tooltip } from "#/ui/tooltip";

// Data 02 — a file manager: the folders in a Tree, the folder's files as a
// list or a grid with a drop zone above them, and the selected file's
// details, in three panes of a Splitter (drag a rule, or Tab onto it and
// use the arrows; the folders and the details collapse). The breadcrumb
// follows the folder and goes back up. Narrower than 720px the panes
// become one view at a time, with a way back. Everything runs on the
// fixtures in `data.ts`; an upload ends in a toast.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Data02({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <FileManager className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

type Pane = "files" | "folders" | "details";

function FileManager({ className }: { className?: string }) {
    const toasts = Toast.useToastManager<ToastData>();
    const [root, narrow] = useNarrow<HTMLDivElement>(720);
    const filesTitle = useId();
    const [folder, setFolder] = useState(ROOT_FOLDER);
    const [expanded, setExpanded] = useState<string[]>([
        ...(FOLDERS.expandedItemIds ?? []),
    ]);
    const [files, setFiles] = useState(FILES);
    const [view, setView] = useState<View>("list");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    // Narrow, the one pane shown; its heading takes the focus when it
    // changes, so the keyboard lands on the new view.
    const [pane, setPane] = useState<Pane>("files");
    const headings = {
        files: useRef<HTMLHeadingElement>(null),
        folders: useRef<HTMLHeadingElement>(null),
        details: useRef<HTMLHeadingElement>(null),
    };
    // A heading to focus after the next render: a new narrow view, or a
    // pane whose focused control just went away (a folder opened from the
    // list or the breadcrumb, a deleted file).
    const [focusing, setFocusing] = useState<{ pane: Pane } | null>(null);
    const focus = (target: Pane) => setFocusing({ pane: target });
    const go = (next: Pane) => {
        setPane(next);
        if (narrow) focus(next);
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: the headings are refs
    useEffect(() => {
        if (focusing) headings[focusing.pane].current?.focus();
    }, [focusing]);

    const shown = files[folder] ?? [];
    const selected = shown.find((file) => file.id === selectedId) ?? null;

    const done = (title: string, description: string) =>
        toasts.add({
            title,
            description,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });

    const openFolder = (next: string, refocus = false) => {
        setFolder(next);
        setSelectedId(null);
        // Its parents open in the tree, so the selected folder is in view.
        const parents = folderPath(next).slice(0, -1);
        setExpanded((current) => [
            ...current,
            ...parents.filter((id) => !current.includes(id)),
        ]);
        go("files");
        if (refocus) focus("files");
    };

    const selectFile = (file: FileEntry) => {
        setSelectedId(file.id);
        if (narrow) go("details");
    };

    async function upload(accepted: readonly File[]) {
        if (accepted.length === 0) return;
        const made = await uploadFiles(accepted);
        setFiles((all) => ({
            ...all,
            [folder]: [...(all[folder] ?? []), ...made],
        }));
        done(
            made.length === 1 ? "File uploaded" : "Files uploaded",
            `${made.length === 1 ? made[0]?.name : `${made.length} files`} added to ${folderLabel(folder)}.`,
        );
    }

    const download = (file: FileEntry) =>
        done("Download started", `${file.name} is on its way.`);

    // The context menu's copy: the details pane copies through its
    // Clipboard; a menu item writes the link itself.
    async function copyLink(file: FileEntry) {
        try {
            await navigator.clipboard.writeText(fileLink(file));
            done(
                "Link copied",
                `The link to ${file.name} is on your clipboard.`,
            );
        } catch {
            toasts.add({
                title: "The link was not copied",
                description: "Copy it from the file's details instead.",
            });
        }
    }

    const removeFile = (file: FileEntry) => {
        setFiles((all) => ({
            ...all,
            [folder]: (all[folder] ?? []).filter((one) => one.id !== file.id),
        }));
        setSelectedId(null);
        go("files");
        focus("files");
        done("File deleted", `${file.name} was removed.`);
    };

    const folders = (
        <PaneSection
            as="nav"
            label="Folders"
            heading={headings.folders}
            back={
                narrow ? (
                    <BackButton onClick={() => go("files")}>Files</BackButton>
                ) : undefined
            }
        >
            <FolderTree
                folder={folder}
                expanded={expanded}
                onFolderChange={openFolder}
                onExpandedChange={setExpanded}
            />
        </PaneSection>
    );

    const contents = (
        <section
            aria-labelledby={filesTitle}
            className="@container flex flex-col gap-3"
        >
            <div className="flex flex-wrap items-center gap-2">
                {narrow && (
                    <Clickable.Button
                        variant="outline"
                        size="sm"
                        onClick={() => go("folders")}
                    >
                        <FolderTreeIcon />
                        Folders
                    </Clickable.Button>
                )}
                <Text.Heading
                    as="h2"
                    id={filesTitle}
                    ref={headings.files}
                    tabIndex={-1}
                    className="me-auto text-base outline-none"
                >
                    {folderLabel(folder)}
                </Text.Heading>
                <Tooltip.Provider>
                    <ToggleGroup
                        aria-label="View"
                        value={[view]}
                        onValueChange={(next) => {
                            const value = next[0];
                            if (value === "list" || value === "grid")
                                setView(value);
                        }}
                    >
                        <Tooltip.Root>
                            <Tooltip.Trigger
                                render={
                                    <Toggle
                                        value="list"
                                        shape="square"
                                        aria-label="List"
                                    />
                                }
                            >
                                <ListIcon />
                            </Tooltip.Trigger>
                            <Tooltip.Content>List view</Tooltip.Content>
                        </Tooltip.Root>
                        <Tooltip.Root>
                            <Tooltip.Trigger
                                render={
                                    <Toggle
                                        value="grid"
                                        shape="square"
                                        aria-label="Grid"
                                    />
                                }
                            >
                                <LayoutGridIcon />
                            </Tooltip.Trigger>
                            <Tooltip.Content>Grid view</Tooltip.Content>
                        </Tooltip.Root>
                    </ToggleGroup>
                </Tooltip.Provider>
            </div>
            <DropZone.Template.Simple
                hint="Any file type"
                onFileDrop={({ acceptedFiles }) => upload(acceptedFiles)}
                announcement={({ acceptedFiles }) =>
                    `${acceptedFiles.length} uploaded to ${folderLabel(folder)}`
                }
            >
                Drop files here or click to upload
            </DropZone.Template.Simple>
            <FileList
                folder={folder}
                files={shown}
                view={view}
                selected={selectedId}
                onOpenFolder={(id) => openFolder(id, true)}
                onSelectFile={selectFile}
                onDownload={download}
                onCopyLink={copyLink}
                onDelete={removeFile}
            />
        </section>
    );

    const details = (
        <PaneSection
            as="aside"
            label="Details"
            heading={headings.details}
            back={
                narrow ? (
                    <BackButton onClick={() => go("files")}>
                        {folderLabel(folder)}
                    </BackButton>
                ) : undefined
            }
        >
            <FileDetails
                file={selected}
                folder={folder}
                onDownload={download}
                onDelete={removeFile}
            />
        </PaneSection>
    );

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
                className,
            )}
        >
            <header className="flex flex-col gap-1">
                <Text.Heading>Files</Text.Heading>
                <FolderBreadcrumb
                    folder={folder}
                    onFolderChange={(id) => openFolder(id, true)}
                />
            </header>
            {narrow ? (
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {pane === "folders"
                        ? folders
                        : pane === "details"
                          ? details
                          : contents}
                </div>
            ) : (
                <div
                    className={foundation.panel({
                        class: "flex min-h-0 flex-1 overflow-hidden",
                    })}
                >
                    <Splitter.Group className="h-full w-full">
                        <Splitter.Panel
                            defaultSize="14rem"
                            minSize="10rem"
                            collapsible
                        >
                            <div className="h-full overflow-y-auto p-3">
                                {folders}
                            </div>
                        </Splitter.Panel>
                        <Splitter.Separator aria-label="Resize the folders">
                            <Splitter.Grip />
                        </Splitter.Separator>
                        <Splitter.Panel minSize="30%">
                            <div className="h-full overflow-y-auto p-3">
                                {contents}
                            </div>
                        </Splitter.Panel>
                        <Splitter.Separator aria-label="Resize the details">
                            <Splitter.Grip />
                        </Splitter.Separator>
                        <Splitter.Panel
                            defaultSize="15rem"
                            minSize="12rem"
                            collapsible
                        >
                            <div className="h-full overflow-y-auto p-3">
                                {details}
                            </div>
                        </Splitter.Panel>
                    </Splitter.Group>
                </div>
            )}
        </div>
    );
}

// A pane: its heading (named, focusable for the narrow view's moves) and,
// narrow, the way back above it.
function PaneSection({
    as: Landmark = "section",
    label,
    heading,
    back,
    children,
}: {
    /** its landmark: the folders are a `nav`, the details an `aside` */
    as?: "section" | "nav" | "aside";
    label: string;
    heading: RefObject<HTMLHeadingElement | null>;
    back?: ReactNode;
    children: ReactNode;
}) {
    const id = useId();
    return (
        <Landmark aria-labelledby={id} className="flex flex-col gap-3">
            {back}
            <Text.Heading
                as="h2"
                id={id}
                ref={heading}
                tabIndex={-1}
                className="text-base outline-none"
            >
                {label}
            </Text.Heading>
            {children}
        </Landmark>
    );
}

function BackButton({
    onClick,
    children,
}: {
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Clickable.Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={onClick}
        >
            <ArrowLeftIcon className="rtl:-scale-x-100" />
            {children}
        </Clickable.Button>
    );
}
