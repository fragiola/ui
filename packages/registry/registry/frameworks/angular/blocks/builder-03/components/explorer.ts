import { Component, input, linkedSignal, output } from "@angular/core";
import { selection } from "@fragiola/tree-angular/selection";
import { typeAhead } from "@fragiola/tree-angular/type-ahead";
import { LucideFile, LucideFolder } from "@lucide/angular";
import { FILES, PROJECT } from "#/blocks/builder-03/data";
import { TREE } from "#/ui/tree";

const features = [selection({ mode: "single" }), typeAhead()] as const;

// The project's files as a Tree: click a file, or move to it with the
// arrows and press Enter, and it opens as an editor tab (or comes to the
// front when it is open). The selection follows the active editor tab, so
// the tree always shows which file is in front. The host renders no box of
// its own: the tree is inside.
@Component({
    selector: "[fuiExplorer]",
    imports: [TREE, LucideFile, LucideFolder],
    host: { class: "contents" },
    template: `
        <div
            fuiTreeTemplateSimple
            [defaultTree]="project"
            [features]="features"
            aria-label="Project files"
            expandOnClick
            [selectedItemIds]="selected()"
            (selectedItemIdsChange)="change($event)"
            [icon]="icon"
            [class]="tree"
        ></div>
        <ng-template #icon let-item>
            @if (item.kind === "folder") {
                <svg lucideFolder aria-hidden="true"></svg>
            } @else {
                <svg lucideFile aria-hidden="true"></svg>
            }
        </ng-template>
    `,
})
export class Explorer {
    readonly activeFileId = input.required<string | undefined>();
    /** A file to open (React's `onOpen`). */
    readonly open = output<string>();
    protected readonly project = PROJECT;
    protected readonly features = features;
    protected readonly tree = "p-1";
    // The tree's selection: the active file's, until a click changes it.
    protected readonly selected = linkedSignal<readonly string[]>(() => {
        const id = this.activeFileId();
        return id ? [id] : [];
    });

    protected change(ids: readonly string[]) {
        this.selected.set(ids);
        const id = ids[0];
        if (id && FILES[id]) this.open.emit(id);
    }
}
