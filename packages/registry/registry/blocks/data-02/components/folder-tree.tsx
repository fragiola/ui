"use client";

import { selection } from "@fragiola/tree-react/selection";
import { typeAhead } from "@fragiola/tree-react/type-ahead";
import { FolderIcon, FolderOpenIcon } from "lucide-react";
import { FOLDERS, type FolderTypes } from "#/blocks/data-02/data";
import { Tree } from "#/ui/tree";

// Made once: a tree installs its features when it mounts.
const features = [selection({ mode: "single" }), typeAhead()] as const;

// The folders, a Tree with one selected folder: the one the files and the
// breadcrumb show. Click a folder, or Tab in and use the arrows, Home, End
// and Enter, and type a name. Selection and expansion are the block's
// (`folder`, `expanded`), so the breadcrumb and the list move it too.
export function FolderTree({
    folder,
    expanded,
    onFolderChange,
    onExpandedChange,
}: {
    folder: string;
    expanded: readonly string[];
    onFolderChange: (folder: string) => void;
    onExpandedChange: (expanded: string[]) => void;
}) {
    return (
        <Tree.Template.Simple<FolderTypes, typeof features>
            defaultTree={FOLDERS}
            features={features}
            aria-label="Folders"
            selectedItemIds={[folder]}
            onSelectedItemIdsChange={(ids) => {
                // A click on the selected folder keeps it: one is always shown.
                const next = ids[0];
                if (next) onFolderChange(next);
            }}
            expandedItemIds={expanded}
            onExpandedItemIdsChange={onExpandedChange}
            icon={(item) =>
                item.id === folder ? (
                    <FolderOpenIcon aria-hidden="true" />
                ) : (
                    <FolderIcon aria-hidden="true" />
                )
            }
        />
    );
}
