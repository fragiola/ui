import { Component, computed, input, output } from "@angular/core";
import { LucideChevronRight } from "@lucide/angular";
import { folderLabel, folderPath } from "#/blocks/data-02/data";
import { BREADCRUMB } from "#/ui/breadcrumb";

// Where the files are: every folder from the top down to the one shown,
// each a link back to it (an anchor: the app's router decides), the last one the current page.
// React's `onFolderChange` is the `folderChange` output. A component that
// renders the breadcrumb (`contents`).
@Component({
    selector: "[fuiFolderBreadcrumb]",
    imports: [BREADCRUMB, LucideChevronRight],
    host: { class: "contents" },
    template: `
        <nav fuiBreadcrumbRoot aria-label="Folder path">
            <ol fuiBreadcrumbList>
                @for (id of path(); track id; let first = $first) {
                    @if (!first) {
                        <li fuiBreadcrumbSeparator>
                            <svg lucideChevronRight [class]="mirror"></svg>
                        </li>
                    }
                    <li fuiBreadcrumbItem>
                        @if (id === folder()) {
                            <span fuiBreadcrumbPage>{{ label(id) }}</span>
                        } @else {
                            <a fuiBreadcrumbLink [href]="'#' + id" (click)="go($event, id)">{{ label(id) }}</a>
                        }
                    </li>
                }
            </ol>
        </nav>
    `,
})
export class FolderBreadcrumb {
    readonly folder = input.required<string>();
    readonly folderChange = output<string>();
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly path = computed(() => folderPath(this.folder()));
    protected readonly label = folderLabel;

    protected go(event: MouseEvent, id: string): void {
        event.preventDefault();
        this.folderChange.emit(id);
    }
}
