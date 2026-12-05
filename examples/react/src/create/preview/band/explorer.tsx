import type { TreeJson } from "@fragiola/tree-react";
import { selection } from "@fragiola/tree-react/selection";
import { typeAhead } from "@fragiola/tree-react/type-ahead";
import { FileIcon, FolderIcon } from "lucide-react";
import { Splitter } from "#/components/ui/splitter";
import { Tree } from "#/components/ui/tree";
import { useTone } from "../card";

// Tree and Splitter's panel: a project's files beside an editor.

type Files = { items: { folder: undefined; file: undefined } };
const TREE_FEATURES = [selection({ mode: "multiple" }), typeAhead()] as const;
const PROJECT: TreeJson<Files> = {
    version: 1,
    rootItemIds: ["src", "public", "package", "readme"],
    items: {
        src: {
            kind: "folder",
            label: "src",
            childItemIds: ["components", "lib", "app"],
        },
        components: {
            kind: "folder",
            label: "components",
            childItemIds: ["button", "dialog", "field"],
        },
        button: { kind: "file", label: "button.tsx" },
        dialog: { kind: "file", label: "dialog.tsx" },
        field: { kind: "file", label: "field.tsx" },
        lib: { kind: "folder", label: "lib", childItemIds: ["cn", "palette"] },
        cn: { kind: "file", label: "cn.ts" },
        palette: { kind: "file", label: "palette.ts" },
        app: { kind: "file", label: "app.tsx" },
        public: { kind: "folder", label: "public", childItemIds: ["favicon"] },
        favicon: { kind: "file", label: "favicon.svg" },
        package: { kind: "file", label: "package.json" },
        readme: { kind: "file", label: "README.md" },
    },
    expandedItemIds: ["src", "components"],
    selectedItemIds: ["dialog"],
};

export function Explorer() {
    const { control } = useTone();
    return (
        <Splitter.Template.Simple className={`${control} h-full`}>
            <Splitter.Panel
                id="files"
                defaultSize="45%"
                minSize="25%"
                collapsible
            >
                <div className="h-full overflow-auto p-1">
                    <Tree.Template.Simple<Files, typeof TREE_FEATURES>
                        defaultTree={PROJECT}
                        features={TREE_FEATURES}
                        aria-label="Project files"
                        icon={(item) =>
                            item.kind === "folder" ? (
                                <FolderIcon aria-hidden="true" />
                            ) : (
                                <FileIcon aria-hidden="true" />
                            )
                        }
                    />
                </div>
            </Splitter.Panel>
            <Splitter.Panel id="editor">
                <pre className="h-full overflow-auto p-3 font-mono text-xs leading-relaxed text-palette-accent/85">
                    {`import { Dialog } from "@/components/ui/dialog";

export function Confirm() {
    return (
        <Dialog.Root>
            <Dialog.Trigger>Open</Dialog.Trigger>
        </Dialog.Root>
    );
}`}
                </pre>
            </Splitter.Panel>
        </Splitter.Template.Simple>
    );
}
