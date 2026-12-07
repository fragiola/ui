import { Component, input, output } from "@angular/core";
import { selection } from "@fragiola/tree-angular/selection";
import { typeAhead } from "@fragiola/tree-angular/type-ahead";
import { LucideFolder, LucideFolderOpen } from "@lucide/angular";
import { FOLDERS } from "#/blocks/data-02/data";
import { TREE } from "#/ui/tree";

// Made once: a tree installs its features when it mounts.
const features = [selection({ mode: "single" }), typeAhead()] as const;

// The folders, a Tree with one selected folder: the one the files and the
// breadcrumb show. Click a folder, or Tab in and use the arrows, Home, End
// and Enter, and type a name. Selection and expansion are the block's
// (`folder`, `expanded`), so the breadcrumb and the list move it too.
// React's callbacks are outputs (`folderChange`, `expandedChange`); its
// `icon` function is a template given the item. A component that renders
// the tree (`contents`).
@Component({
    selector: "[fuiFolderTree]",
    imports: [TREE, LucideFolder, LucideFolderOpen],
    host: { class: "contents" },
    template: `
        <div
            fuiTreeTemplateSimple
            [defaultTree]="folders"
            [features]="features"
            aria-label="Folders"
            [selectedItemIds]="[folder()]"
            (selectedItemIdsChange)="select($event)"
            [expandedItemIds]="expanded()"
            (expandedItemIdsChange)="expandedChange.emit($event)"
            [icon]="icon"
        ></div>
        <ng-template #icon let-item>
            @if (item.id === folder()) {
                <svg lucideFolderOpen aria-hidden="true"></svg>
            } @else {
                <svg lucideFolder aria-hidden="true"></svg>
            }
        </ng-template>
    `,
})
export class FolderTree {
    readonly folder = input.required<string>();
    readonly expanded = input.required<readonly string[]>();
    readonly folderChange = output<string>();
    readonly expandedChange = output<string[]>();
    protected readonly folders = FOLDERS;
    protected readonly features = features;

    protected select(ids: readonly string[]): void {
        // A click on the selected folder keeps it: one is always shown.
        const next = ids[0];
        if (next) this.folderChange.emit(next);
    }
}
