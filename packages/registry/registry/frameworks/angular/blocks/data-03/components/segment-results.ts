import { Component, computed, input, output } from "@angular/core";
import { LucideUsers } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { type Customer, day, money, type Plan } from "#/blocks/data-03/data";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";
import { EMPTY } from "#/ui/empty";
import { PAGINATION } from "#/ui/pagination";
import { TABLE } from "#/ui/table";

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const PER_PAGE = 8;

const PLAN_PALETTE: Record<Plan, string> = {
    Free: "palette-neutral",
    Starter: "palette-blue",
    Pro: "palette-purple",
    Enterprise: "palette-orange",
};

/** React's useId: a unique id per card title. */
let ids = 0;

/** The pages a strip shows: the first, the last, the current one and its neighbours; `null` for a gap. */
function pageLinks(current: number, pages: number): (number | null)[] {
    const shown = [1, current - 1, current, current + 1, pages]
        .filter((page) => page >= 1 && page <= pages)
        .filter((page, index, all) => all.indexOf(page) === index)
        .sort((a, b) => a - b);
    return shown.flatMap((page, index) => {
        const before = shown[index - 1];
        return before !== undefined && page - before > 1
            ? [null, page]
            : [page];
    });
}

// The customers the segment selects, a page at a time: the name and email,
// the plan, the country, the orders and what they spent. The columns past
// the name and the plan show as the card grows. The pages are
// buttons over local state (no router): a press shows that page
// (`pageChange`, React's `onPageChange`). A component that renders the
// card (`contents`); its `class` goes to the card.
@Component({
    selector: "[fuiSegmentResults]",
    imports: [LucideUsers, Badge, CARD, EMPTY, PAGINATION, TABLE],
    host: { class: "contents" },
    template: `
        <div fuiCardRoot role="region" [attr.aria-labelledby]="titleId" [class]="card()">
            <div fuiCardHeader [class]="padded">
                <h2 fuiCardTitle [id]="titleId">Matching customers</h2>
                <p fuiCardDescription>{{ description() }}</p>
            </div>
            <div fuiCardContent [class]="content">
                @if (empty()) {
                    <div fuiEmptyRoot>
                        <div fuiEmptyHeader>
                            <span fuiEmptyIcon><svg lucideUsers></svg></span>
                            <h3 fuiEmptyTitle>No customers match</h3>
                            <p fuiEmptyDescription>Loosen a condition or remove one.</p>
                        </div>
                    </div>
                } @else {
                    <div fuiTableRoot>
                        <thead fuiTableHeader>
                            <tr fuiTableRow>
                                <th fuiTableHead>Customer</th>
                                <th fuiTableHead>Plan</th>
                                <th fuiTableHead [class]="countryHead">Country</th>
                                <th fuiTableHead [class]="ordersHead">Orders</th>
                                <th fuiTableHead [class]="spentHead">Spent</th>
                            </tr>
                        </thead>
                        <tbody fuiTableBody>
                            @for (customer of shown(); track customer.id) {
                                <tr fuiTableRow>
                                    <td fuiTableCell>
                                        <div [class]="name">{{ customer.name }}</div>
                                        <div [class]="email">{{ customer.email }}</div>
                                    </td>
                                    <td fuiTableCell>
                                        <span fuiBadge variant="outline" [class]="palette(customer.plan)">{{ customer.plan }}</span>
                                    </td>
                                    <td fuiTableCell [class]="countryCell">{{ customer.country }}</td>
                                    <td fuiTableCell [class]="ordersCell" [attr.title]="lastOrder(customer)">{{ customer.orders }}</td>
                                    <td fuiTableCell [class]="spentCell">{{ money(customer.spent) }}</td>
                                </tr>
                            }
                        </tbody>
                    </div>
                }
                @if (paged()) {
                    <nav fuiPaginationRoot aria-label="Result pages">
                        <ul fuiPaginationContent>
                            <li fuiPaginationItem>
                                <button
                                    fuiPaginationPrevious
                                    type="button"
                                    [disabled]="atStart()"
                                    [attr.aria-disabled]="atStart() || null"
                                    (click)="go(current() - step)"
                                >
                                    <span [class]="arrowLabel">Previous</span>
                                </button>
                            </li>
                            @for (to of links(); track $index) {
                                <li fuiPaginationItem>
                                    @if (to === null) {
                                        <span fuiPaginationEllipsis></span>
                                    } @else {
                                        <button
                                            fuiPaginationLink
                                            type="button"
                                            [active]="to === current()"
                                            [attr.aria-label]="'Page ' + to"
                                            (click)="go(to)"
                                        >
                                            {{ to }}
                                        </button>
                                    }
                                </li>
                            }
                            <li fuiPaginationItem>
                                <button
                                    fuiPaginationNext
                                    type="button"
                                    [disabled]="atEnd()"
                                    [attr.aria-disabled]="atEnd() || null"
                                    (click)="go(current() + step)"
                                >
                                    <span [class]="arrowLabel">Next</span>
                                </button>
                            </li>
                        </ul>
                    </nav>
                }
            </div>
        </div>
    `,
})
export class SegmentResults {
    readonly customers = input.required<readonly Customer[]>();
    readonly page = input.required<number>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** A page pressed (React's onPageChange). */
    readonly pageChange = output<number>();

    protected readonly titleId = `data-03-results-${++ids}`;
    protected readonly card = computed(() =>
        cn("@container/results min-w-0", this.userClass()),
    );
    protected readonly padded = "px-4 @lg:px-6";
    protected readonly content = "px-4 @lg:px-6 flex flex-col gap-4";
    protected readonly countryHead = "hidden @xl/results:table-cell";
    protected readonly ordersHead = "hidden text-end @2xl/results:table-cell";
    protected readonly spentHead = "hidden text-end @sm/results:table-cell";
    protected readonly name = "font-medium";
    protected readonly email = "text-xs break-all text-palette-accent/85";
    protected readonly countryCell =
        "hidden whitespace-nowrap text-palette-accent/85 @xl/results:table-cell";
    protected readonly ordersCell =
        "hidden text-end tabular-nums @2xl/results:table-cell";
    protected readonly spentCell =
        "hidden text-end tabular-nums @sm/results:table-cell";
    protected readonly arrowLabel = "sr-only @md/results:not-sr-only";
    protected readonly step = 1;
    protected readonly money = money;

    protected readonly pages = computed(() =>
        Math.max(1, Math.ceil(this.customers().length / PER_PAGE)),
    );
    protected readonly current = computed(() =>
        Math.min(this.page(), this.pages()),
    );
    private readonly from = computed(() => (this.current() - 1) * PER_PAGE);
    protected readonly shown = computed(() =>
        this.customers().slice(this.from(), this.from() + PER_PAGE),
    );
    protected readonly description = computed(() =>
        this.empty()
            ? "No customers yet."
            : `Showing ${this.from() + 1}–${this.from() + this.shown().length} of ${this.customers().length}`,
    );
    protected readonly empty = computed(() => this.customers().length === 0);
    protected readonly paged = computed(() => this.pages() > 1);
    protected readonly atStart = computed(() => this.current() === 1);
    protected readonly atEnd = computed(() => this.current() === this.pages());
    protected readonly links = computed(() =>
        pageLinks(this.current(), this.pages()),
    );

    protected palette(plan: Plan): string {
        return PLAN_PALETTE[plan];
    }

    protected lastOrder(customer: Customer): string | null {
        return customer.orders ? `Last order ${day(customer.lastOrder)}` : null;
    }

    protected go(to: number): void {
        if (to >= 1 && to <= this.pages()) this.pageChange.emit(to);
    }
}
