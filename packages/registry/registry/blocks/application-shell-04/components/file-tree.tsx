"use client";

import { selection } from "@fragiola/tree-react/selection";
import { typeAhead } from "@fragiola/tree-react/type-ahead";
import { FileIcon, FolderIcon } from "lucide-react";
import {
    type ExplorerTypes,
    FILES,
    PROJECT,
} from "#/blocks/application-shell-04/data";
import { Tree } from "#/ui/tree";

// The project's files as a Tree: arrows move, Enter or a click selects,
// a letter jumps to the next name that starts with it. Selecting a file
// opens it (`onOpen`); a folder opens and closes from its row. The
// selection follows the active tab, so the tree always shows which file is
// in front.

const features = [selection({ mode: "single" }), typeAhead()] as const;

export function FileTree({
    active,
    onOpen,
}: {
    active: string | undefined;
    onOpen: (fileId: string) => void;
}) {
    return (
        <Tree.Template.Simple<ExplorerTypes, typeof features>
            defaultTree={PROJECT}
            features={features}
            aria-label="Project files"
            expandOnClick
            selectedItemIds={active ? [active] : []}
            onSelectedItemIdsChange={(ids) => {
                const id = ids.at(-1);
                if (id && FILES[id]) onOpen(id);
            }}
            icon={(item) =>
                item.kind === "folder" ? (
                    <FolderIcon aria-hidden="true" />
                ) : (
                    <FileIcon aria-hidden="true" />
                )
            }
        />
    );
}
