import { Component } from "@angular/core";
import { PAGINATION } from "#/components/ui/pagination";

// The footer of an invoice list in the default look: a count in secondary
// text and the pages, the current one lit as `current` (a soft fill, text in
// contrast). The pagination carries no palette class and takes the floor's.
// Then the first page, where there is no previous page to go to.
@Component({
    selector: "example-pagination",
    imports: [PAGINATION],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <span class="text-sm text-palette-accent/85">Showing 161–180 of 412 invoices</span>
                <nav fuiPaginationRoot>
                    <ul fuiPaginationContent>
                        <li fuiPaginationItem><a fuiPaginationPrevious href="?page=8"></a></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=1">1</a></li>
                        <li fuiPaginationItem><span fuiPaginationEllipsis></span></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=8">8</a></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=9" [active]="true">9</a></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=10">10</a></li>
                        <li fuiPaginationItem><span fuiPaginationEllipsis></span></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=21">21</a></li>
                        <li fuiPaginationItem><a fuiPaginationNext href="?page=10"></a></li>
                    </ul>
                </nav>
            </div>

            <!-- on the first page, Previous is disabled -->
            <div class="flex flex-col items-start gap-2">
                <span class="font-mono text-xs text-palette-accent/85">first page</span>
                <nav fuiPaginationRoot>
                    <ul fuiPaginationContent>
                        <li fuiPaginationItem><a fuiPaginationPrevious href="?page=1" [disabled]="true"></a></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=1" [active]="true">1</a></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=2">2</a></li>
                        <li fuiPaginationItem><a fuiPaginationLink href="?page=3">3</a></li>
                        <li fuiPaginationItem><a fuiPaginationNext href="?page=2"></a></li>
                    </ul>
                </nav>
            </div>
        </div>
    `,
})
export default class PaginationExample {}
