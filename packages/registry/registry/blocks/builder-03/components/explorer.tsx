"use client";

import { selection } from "@fragiola/tree-react/selection";
import { typeAhead } from "@fragiola/tree-react/type-ahead";
import { FileIcon, FolderIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { FILES, PROJECT, type TreeTypes } from "#/blocks/builder-03/data";
import { Tree } from "#/ui/tree";

const features = [selection({ mode: "single" }), typeAhead()] as const;

// The project's files as a Tree: click a file, or move to it with the
// arrows and press Enter, and it opens as an editor tab (or comes to the
// front when it is open). The selection follows the active editor tab, so
// the tree always shows which file is in front.
export function Explorer({
    activeFileId,
    onOpen,
}: {
    activeFileId: string | undefined;
    onOpen: (fileId: string) => void;
}) {
    const [selected, setSelected] = useState<readonly string[]>(
        activeFileId ? [activeFileId] : [],
    );
    useEffect(() => {
        setSelected(activeFileId ? [activeFileId] : []);
    }, [activeFileId]);
    return (
        <Tree.Template.Simple<TreeTypes, typeof features>
            defaultTree={PROJECT}
            features={features}
            aria-label="Project files"
            expandOnClick
            selectedItemIds={selected}
            onSelectedItemIdsChange={(ids) => {
                setSelected(ids);
                const id = ids[0];
                if (id && FILES[id]) onOpen(id);
            }}
            icon={(item) =>
                item.kind === "folder" ? (
                    <FolderIcon aria-hidden="true" />
                ) : (
                    <FileIcon aria-hidden="true" />
                )
            }
            className="p-1"
        />
    );
}
