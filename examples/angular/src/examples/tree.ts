import { Component } from "@angular/core";
import type { TreeJson } from "@fragiola/tree-angular";
import { dragAndDrop } from "@fragiola/tree-angular/drag-and-drop";
import { selection } from "@fragiola/tree-angular/selection";
import { typeAhead } from "@fragiola/tree-angular/type-ahead";
import { LucideFile, LucideFolder } from "@lucide/angular";
import { TREE } from "#/components/ui/tree";

// A tree in one line: Tree.Template.Simple renders every item, its toggle
// and its children, and the UI of each feature the model has: here
// multiple selection, type-ahead and drag and drop (the drop indicator).
// Click a row (Shift / Ctrl extend), or Tab in and use the arrows, Home,
// End and Enter, and type a name. Drag a row onto a folder, or press
// Ctrl+Shift+D, the arrows and Enter to move it with the keyboard.
//
// `indicatorInset: 36` starts the drop line at the icon (the root's and the
// row's padding, the toggle and a gap: 4 + 8 + 16 + 8 pixels).

type Types = { items: { folder: undefined; file: undefined } };

const features = [
    selection({ mode: "multiple" }),
    typeAhead(),
    dragAndDrop({ indicatorInset: 36 }),
] as const;

const json: TreeJson<Types> = {
    version: 1,
    rootItemIds: ["src", "public", "package", "readme"],
    items: {
        src: {
            kind: "folder",
            label: "src",
            childItemIds: ["components", "app", "main"],
        },
        components: {
            kind: "folder",
            label: "components",
            childItemIds: ["button", "dialog"],
        },
        button: { kind: "file", label: "button.tsx" },
        dialog: { kind: "file", label: "dialog.tsx" },
        app: { kind: "file", label: "app.tsx" },
        main: { kind: "file", label: "main.tsx" },
        public: {
            kind: "folder",
            label: "public",
            childItemIds: ["favicon"],
        },
        favicon: { kind: "file", label: "favicon.svg" },
        package: { kind: "file", label: "package.json" },
        readme: { kind: "file", label: "README.md" },
    },
    expandedItemIds: ["src", "components"],
};

@Component({
    selector: "example-tree",
    imports: [TREE, LucideFile, LucideFolder],
    host: { class: "contents" },
    template: `
        <div class="p-4">
            <div
                fuiTreeTemplateSimple
                [defaultTree]="json"
                [features]="features"
                aria-label="Project files"
                [icon]="icon"
                class="max-w-sm rounded-lg border border-palette-line"
            ></div>
            <ng-template #icon let-item>
                @if (item.kind === "folder") {
                    <svg lucideFolder aria-hidden="true"></svg>
                } @else {
                    <svg lucideFile aria-hidden="true"></svg>
                }
            </ng-template>
        </div>
    `,
})
export default class TreeExample {
    protected readonly json = json;
    protected readonly features = features;
}
