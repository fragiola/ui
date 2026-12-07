import { Component, computed, input, output } from "@angular/core";
import { selection } from "@fragiola/tree-angular/selection";
import { typeAhead } from "@fragiola/tree-angular/type-ahead";
import { LucideFile, LucideFolder } from "@lucide/angular";
import { FILES, PROJECT } from "#/blocks/application-shell-04/data";
import { TREE } from "#/ui/tree";

// The project's files as a Tree: arrows move, Enter or a click selects,
// a letter jumps to the next name that starts with it. Selecting a file
// opens it (`(open)`, React's `onOpen`); a folder opens and closes from its
// row. The selection follows the active tab, so the tree always shows which
// file is in front.

const features = [selection({ mode: "single" }), typeAhead()] as const;

@Component({
    selector: "[fuiFileTree]",
    imports: [TREE, LucideFile, LucideFolder],
    host: { class: "contents" },
    template: `
        <div
            fuiTreeTemplateSimple
            [defaultTree]="project"
            [features]="features"
            aria-label="Project files"
            [expandOnClick]="true"
            [selectedItemIds]="selected()"
            (selectedItemIdsChange)="change($event)"
            [icon]="icon"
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
export class FileTree {
    readonly active = input<string | undefined>();
    readonly open = output<string>();
    protected readonly project = PROJECT;
    protected readonly features = features;
    protected readonly selected = computed(() => {
        const active = this.active();
        return active ? [active] : [];
    });

    protected change(ids: readonly string[]): void {
        const id = ids.at(-1);
        if (id && FILES[id]) this.open.emit(id);
    }
}
