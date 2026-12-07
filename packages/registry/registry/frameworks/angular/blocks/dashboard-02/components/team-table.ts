import { Component, computed, input, output, signal } from "@angular/core";
import { Badge } from "#/atoms/badge";
import { type Presence, TEAM } from "#/blocks/dashboard-02/data";
import { cn } from "#/lib/cn";
import { AVATAR } from "#/ui/avatar";
import { CARD, CardRoot } from "#/ui/card";
import { PAGINATION } from "#/ui/pagination";
import { TABLE } from "#/ui/table";

// Who is on the team this week, whether they can be reached and how many
// tickets they hold, a page of them at a time under Pagination (its pages
// are buttons: the page is local state, not a URL). The table scrolls
// inside itself on a phone. The host is the card (`<div fuiTeamTable>`).
const PAGE_SIZE = 5;

const PRESENCE: Record<Presence, string> = {
    "On call": "palette-blue",
    Available: "palette-green",
    Away: "palette-orange",
};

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
                    (click)="go(page() - 1)"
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
                    (click)="go(page() + 1)"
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
    selector: "[fuiTeamTable]",
    imports: [Badge, AVATAR, CARD, PAGINATION, TABLE, Pager],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Team</h2>
            <p fuiCardDescription>On rotation this week.</p>
        </div>
        <div fuiCardContent>
            <div fuiTableRoot>
                <thead fuiTableHeader>
                    <tr fuiTableRow>
                        <th fuiTableHead>Name</th>
                        <th fuiTableHead>Role</th>
                        <th fuiTableHead>Status</th>
                        <th fuiTableHead [class]="end">Tickets</th>
                    </tr>
                </thead>
                <tbody fuiTableBody>
                    @for (person of shown(); track person.name) {
                        <tr fuiTableRow>
                            <td fuiTableCell>
                                <span [class]="who">
                                    <span fuiAvatarRoot [class]="avatar">
                                        <span fuiAvatarFallback [class]="initials">{{ person.initials }}</span>
                                    </span>
                                    {{ person.name }}
                                </span>
                            </td>
                            <td fuiTableCell [class]="role">{{ person.role }}</td>
                            <td fuiTableCell>
                                <span fuiBadge variant="outline" [class]="status(person.presence)">{{ person.presence }}</span>
                            </td>
                            <td fuiTableCell [class]="tickets">{{ person.tickets }}</td>
                        </tr>
                    }
                </tbody>
            </div>
        </div>
        <div fuiCardFooter [class]="footer">
            <span [class]="range">{{ from() }}–{{ to() }} of {{ total }} people</span>
            <nav fuiPaginationRoot fuiPager aria-label="Team pages" [page]="page()" [pages]="pages" (pageChange)="page.set($event)"></nav>
        </div>
    `,
})
export class TeamTable {
    protected readonly end = "text-end";
    protected readonly who =
        "flex items-center gap-2 whitespace-nowrap font-medium";
    protected readonly avatar = "size-6";
    protected readonly initials = "text-xs";
    protected readonly role = "whitespace-nowrap text-palette-accent/85";
    protected readonly tickets = "text-end tabular-nums";
    protected readonly footer = "flex-wrap justify-between gap-x-4 gap-y-2";
    protected readonly range = "text-sm text-palette-accent/85";
    protected status(presence: Presence) {
        return cn(PRESENCE[presence], "whitespace-nowrap");
    }
    protected readonly total = TEAM.length;
    protected readonly pages = Math.ceil(TEAM.length / PAGE_SIZE);
    protected readonly page = signal(1);
    protected readonly first = computed(() => (this.page() - 1) * PAGE_SIZE);
    protected readonly shown = computed(() =>
        TEAM.slice(this.first(), this.first() + PAGE_SIZE),
    );
    protected readonly from = computed(() => this.first() + 1);
    protected readonly to = computed(() => this.first() + this.shown().length);
}
