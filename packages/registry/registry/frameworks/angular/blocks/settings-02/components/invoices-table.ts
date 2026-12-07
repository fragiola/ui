import { Component, computed, input, output, signal } from "@angular/core";
import { LucideCircleCheck, LucideDownload } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CLICKABLE } from "#/atoms/clickable";
import { downloadInvoice, INVOICES, money } from "#/blocks/settings-02/data";
import { CARD, CardRoot } from "#/ui/card";
import { PAGINATION } from "#/ui/pagination";
import { Spinner } from "#/ui/spinner";
import { TABLE } from "#/ui/table";
import { injectToastManager, type ToastData } from "#/ui/toast";
import { TOOLTIP } from "#/ui/tooltip";

// The invoices, newest first: the date, the number, the plan, the amount
// and whether it is paid, a page of them at a time under Pagination (its
// pages are buttons: the page is local state, not a URL). Download waits on
// `downloadInvoice` and ends in a toast. The table scrolls inside itself on
// a phone. The host is the card (`<div fuiInvoicesTable>`).
const PAGE_SIZE = 4;

// The pages, Previous and Next as buttons (the consumer's element): the
// table's page is local state. At either end the arrow is `aria-disabled`
// rather than disabled, so the focus stays on it when it reaches the end.
// The host is the `<nav>`.
@Component({
    selector: "[fuiPager]",
    imports: [PAGINATION],
    template: `
        <ul fuiPaginationContent>
            <li fuiPaginationItem>
                <button
                    fuiPaginationPrevious
                    type="button"
                    [disabled]="atStart()"
                    [attr.aria-disabled]="atStart() || null"
                    (click)="go(page() - step)"
                >
                    <span [class]="label">Previous</span>
                </button>
            </li>
            @for (number of numbers(); track number) {
                <li fuiPaginationItem>
                    <button
                        fuiPaginationLink
                        type="button"
                        [active]="number === page()"
                        [attr.aria-label]="'Page ' + number"
                        (click)="go(number)"
                    >
                        {{ number }}
                    </button>
                </li>
            }
            <li fuiPaginationItem>
                <button
                    fuiPaginationNext
                    type="button"
                    [disabled]="atEnd()"
                    [attr.aria-disabled]="atEnd() || null"
                    (click)="go(page() + step)"
                >
                    <span [class]="label">Next</span>
                </button>
            </li>
        </ul>
    `,
})
class Pager {
    protected readonly label = "sr-only @md:not-sr-only";
    readonly page = input.required<number>();
    readonly pages = input.required<number>();
    readonly pageChange = output<number>();
    protected readonly step = 1;
    protected readonly atStart = computed(() => this.page() === 1);
    protected readonly atEnd = computed(() => this.page() === this.pages());
    protected readonly numbers = computed(() =>
        Array.from({ length: this.pages() }, (_, index) => index + 1),
    );
    protected go(to: number) {
        if (to >= 1 && to <= this.pages()) this.pageChange.emit(to);
    }
}

@Component({
    selector: "[fuiInvoicesTable]",
    imports: [
        LucideDownload,
        Badge,
        CLICKABLE,
        CARD,
        PAGINATION,
        Spinner,
        TABLE,
        TOOLTIP,
        Pager,
    ],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Invoices</h2>
            <p fuiCardDescription>Sent to the billing email every month.</p>
        </div>
        <div fuiCardContent>
            <div fuiTableRoot>
                <thead fuiTableHeader>
                    <tr fuiTableRow>
                        <th fuiTableHead>Date</th>
                        <th fuiTableHead>Invoice</th>
                        <th fuiTableHead>Plan</th>
                        <th fuiTableHead [class]="end">Amount</th>
                        <th fuiTableHead>Status</th>
                        <th fuiTableHead><span [class]="hidden">Download</span></th>
                    </tr>
                </thead>
                <tbody fuiTableBody>
                    @for (invoice of shown(); track invoice.id) {
                        <tr fuiTableRow>
                            <td fuiTableCell [class]="date">{{ invoice.date }}</td>
                            <td fuiTableCell [class]="number">{{ invoice.id }}</td>
                            <td fuiTableCell [class]="muted">{{ invoice.plan }}</td>
                            <td fuiTableCell [class]="amount">{{ money(invoice.amount) }}</td>
                            <td fuiTableCell>
                                <span fuiBadge variant="outline" [class]="tone(invoice.status)">{{ invoice.status }}</span>
                            </td>
                            <td fuiTableCell [class]="end">
                                <ng-container fuiTooltipRoot>
                                    <button
                                        fuiTooltipTrigger
                                        fuiClickableButton
                                        variant="icon"
                                        shape="square"
                                        size="sm"
                                        [attr.aria-label]="'Download ' + invoice.id"
                                        [disabled]="pending() === invoice.id"
                                        (click)="download(invoice.id)"
                                    >
                                        @if (pending() === invoice.id) {
                                            <svg fuiSpinner aria-hidden="true"></svg>
                                        } @else {
                                            <svg lucideDownload></svg>
                                        }
                                    </button>
                                    <ng-template fuiTooltipContent>Download</ng-template>
                                </ng-container>
                            </td>
                        </tr>
                    }
                </tbody>
            </div>
        </div>
        <div fuiCardFooter [class]="footer">
            <span [class]="secondary">{{ range() }} of {{ total }} invoices</span>
            <nav fuiPaginationRoot fuiPager aria-label="Invoice pages" [page]="page()" [pages]="pages" (pageChange)="page.set($event)"></nav>
        </div>
    `,
})
export class InvoicesTable {
    protected readonly end = "text-end";
    protected readonly hidden = "sr-only";
    protected readonly date = "whitespace-nowrap";
    protected readonly number = "whitespace-nowrap font-medium";
    protected readonly muted = "text-palette-accent/85";
    protected readonly amount = "text-end tabular-nums";
    protected readonly footer = "flex-wrap justify-between gap-x-4 gap-y-2";
    protected readonly secondary = "text-sm text-palette-accent/85";
    private readonly toasts = injectToastManager<ToastData>();
    protected readonly money = money;
    protected tone(status: string) {
        return status === "Paid" ? "palette-green" : "palette-orange";
    }
    protected readonly total = INVOICES.length;
    protected readonly pages = Math.ceil(INVOICES.length / PAGE_SIZE);
    protected readonly pending = signal<string | undefined>(undefined);
    protected readonly page = signal(1);
    protected readonly first = computed(() => (this.page() - 1) * PAGE_SIZE);
    protected readonly shown = computed(() =>
        INVOICES.slice(this.first(), this.first() + PAGE_SIZE),
    );
    protected readonly range = computed(
        () => `${this.first() + 1}–${this.first() + this.shown().length}`,
    );

    protected async download(id: string) {
        this.pending.set(id);
        await downloadInvoice(id);
        this.pending.set(undefined);
        this.toasts.add({
            title: "Invoice downloaded",
            description: `${id}.pdf is in your downloads.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
