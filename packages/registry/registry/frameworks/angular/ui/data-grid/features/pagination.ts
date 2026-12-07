import {
    Component,
    computed,
    effect,
    inject,
    input,
    signal,
} from "@angular/core";
import {
    type DataGridFeature,
    type DataGridModel,
    type DataGridNode,
    type DataGridRef,
    DataGridRoot as DataGridRootPrimitive,
} from "@fragiola/data-grid-angular";
import type { PaginationTypes } from "@fragiola/data-grid-angular/pagination";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { PAGINATION } from "#/ui/pagination";
import { SELECT } from "#/ui/select";
import { installed } from "./installed";

// The grid's pages (pagination()), in Angular (React's:
// ui/data-grid/features/pagination.tsx): the registry's Pagination —
// Previous, the pages (the first, the last, the current one and its
// neighbours) and Next, as buttons — wired to the model's page
// (`page-info`, `page.set`), with "Page 2 of 40" before them and, given
// `pageSizes`, the registry's Select of the page size (`page-size.set`).
// The rows of the page are the app's: rows in memory (`injectLocalRows`)
// or a server's. Put it below the Root, with the Root's `gridRef`
// (`createDataGridRef()`, the same ref given to the Root); inside the Root
// (or a template declared in it), leave it out. Nothing without
// pagination() installed:
//
//   <div fuiDataGridPagination [gridRef]="gridRef" [pageSizes]="[20, 50]"></div>
//
// A component whose host is `contents`, holding the registry's
// Pagination.Root (`nav`). A gap has no page: its place in the list names
// it (tracked by index).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type PagedModel = DataGridModel<
    unknown,
    DataGridNode,
    readonly [DataGridFeature<PaginationTypes>]
>;

// The pages to show: the first, the last, the current one and its
// neighbours; a gap between them is an ellipsis (`null`).
function pagesAround(current: number, count: number): (number | null)[] {
    const shown = new Set([0, count - 1, current - 1, current, current + 1]);
    const pages: (number | null)[] = [];
    for (let page = 0; page < count; page++) {
        if (shown.has(page)) pages.push(page);
        else if (pages.at(-1) !== null) pages.push(null);
    }
    return pages;
}

@Component({
    selector: "[fuiDataGridPagination]",
    imports: [PAGINATION, SELECT],
    host: { class: "contents" },
    template: `
        @if (page(); as page) {
            <nav fuiPaginationRoot data-slot="data-grid-pagination" [class]="classes()">
                <span [class]="status" aria-live="polite">Page {{ page.shown }} of {{ page.pageCount }}</span>
                <ul fuiPaginationContent>
                    <li fuiPaginationItem>
                        <button type="button" fuiPaginationPrevious [disabled]="page.first" [attr.disabled]="page.first ? '' : null" (click)="go(page.previous)"></button>
                    </li>
                    @for (entry of page.pages; track $index) {
                        @if (entry === null) {
                            <li fuiPaginationItem><span fuiPaginationEllipsis></span></li>
                        } @else {
                            <li fuiPaginationItem>
                                <button type="button" fuiPaginationLink [active]="entry.current" [attr.aria-label]="entry.label" (click)="go(entry.index)">{{ entry.number }}</button>
                            </li>
                        }
                    }
                    <li fuiPaginationItem>
                        <button type="button" fuiPaginationNext [disabled]="page.last" [attr.disabled]="page.last ? '' : null" (click)="go(page.next)"></button>
                    </li>
                </ul>
                @if (sizes(); as sizes) {
                    <ng-container fuiSelectRoot [items]="sizes" [value]="page.pageSize" (valueChange)="resize($event)">
                        <button fuiSelectTrigger aria-label="Rows per page" [class]="pageSize"><span fuiSelectValue></span></button>
                        <ng-template fuiSelectContent>
                            @for (size of sizes; track size.value) {
                                <div fuiSelectItem [value]="size.value">{{ size.label }}</div>
                            }
                        </ng-template>
                    </ng-container>
                }
            </nav>
        }
    `,
})
export class DataGridPagination<TRow = unknown> {
    /**
     * The grid it pages, from outside its Root (`createDataGridRef()`, the
     * same ref given to the Root). Inside the Root, leave it out.
     */
    readonly gridRef = input<DataGridRef<TRow>>();
    /** Page sizes to choose from: a select of them unless left out. */
    readonly pageSizes = input<readonly number[]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });

    readonly #root = inject(DataGridRootPrimitive, { optional: true });
    /** Bumped when the ref is taken or released, and on every command. */
    readonly #version = signal(0);
    readonly #model = computed(() => {
        this.#version();
        const ref = this.gridRef();
        const model = ref ? ref.current?.model : this.#root?.model;
        return model as PagedModel | undefined;
    });

    protected readonly status = sheet.paginationStatus();
    protected readonly pageSize = sheet.pageSize();
    protected readonly classes = computed(() =>
        cn(sheet.pagination(), this.userClass()),
    );

    protected readonly page = computed(() => {
        this.#version();
        const model = this.#model();
        if (!model || !installed(model, "pagination")) return null;
        const { pageIndex, pageSize, pageCount } = model.get("page-info");
        return {
            pageIndex,
            pageCount,
            pageSize: String(pageSize ?? ""),
            shown: Math.min(pageIndex + 1, pageCount),
            first: pageIndex <= 0,
            last: pageIndex >= pageCount - 1,
            previous: pageIndex - 1,
            next: pageIndex + 1,
            // a page's index, its number (from 1) and its name; a gap, null
            pages: pagesAround(pageIndex, pageCount).map((index) =>
                index === null
                    ? null
                    : {
                          index,
                          number: index + 1,
                          label: `Page ${index + 1}`,
                          current: index === pageIndex,
                      },
            ),
        };
    });
    protected readonly sizes = computed(() => {
        const sizes = this.pageSizes();
        return sizes && sizes.length > 0
            ? sizes.map((size) => ({
                  value: String(size),
                  label: String(size),
              }))
            : null;
    });

    constructor() {
        // the ref's root comes and goes
        effect((onCleanup) => {
            const ref = this.gridRef();
            if (!ref) return;
            onCleanup(ref.subscribe(() => this.#version.update((n) => n + 1)));
        });
        // every command makes a new state: the pages follow it
        effect((onCleanup) => {
            const model = this.#model();
            if (!model) return;
            onCleanup(
                model.subscribe(() => this.#version.update((n) => n + 1)),
            );
        });
    }

    protected go(pageIndex: number): void {
        this.#model()?.run("page.set", { pageIndex });
    }

    protected resize(size: unknown): void {
        this.#model()?.run("page-size.set", { pageSize: Number(size) });
    }
}
