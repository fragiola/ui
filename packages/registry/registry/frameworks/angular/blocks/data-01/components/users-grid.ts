import {
    Component,
    effect,
    input,
    output,
    type TemplateRef,
    untracked,
    viewChild,
} from "@angular/core";
import {
    type CellTemplateProps,
    type Column,
    contextOf,
    type DataGridNode,
    DataGridTemplate,
    type RowKey,
    type TemplateContext,
    templateContent,
} from "@fragiola/data-grid-angular";
import { injectLocalRows } from "@fragiola/data-grid-angular/local";
import { navigation } from "@fragiola/data-grid-angular/navigation";
import { pagination } from "@fragiola/data-grid-angular/pagination";
import { rowSelection } from "@fragiola/data-grid-angular/row-selection";
import { sorting } from "@fragiola/data-grid-angular/sorting";
import { Badge } from "#/atoms/badge";
import { UserActions } from "#/blocks/data-01/components/user-actions";
import type { Status, User } from "#/blocks/data-01/data";
import { AVATAR } from "#/ui/avatar";
import { DATA_GRID } from "#/ui/data-grid";

// Made once: a grid installs its features when it mounts. The rows (the
// entry searched and filtered them) are sorted and paged in memory by the
// package's `injectLocalRows`; a check box column comes first.
const features = [navigation(), sorting(), rowSelection(), pagination()];

const TONES: Record<Status, string> = {
    Active: "palette-green",
    Invited: "palette-blue",
    Suspended: "palette-neutral",
};

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

// Minutes since a user was seen, in words: "now", "5 minutes ago",
// "yesterday", "last week".
function lastSeen(minutes: number | null): string {
    if (minutes === null) return "Never";
    if (minutes < 60) return relative.format(-minutes, "minute");
    if (minutes < 1440)
        return relative.format(-Math.round(minutes / 60), "hour");
    if (minutes < 10080)
        return relative.format(-Math.round(minutes / 1440), "day");
    return relative.format(-Math.round(minutes / 10080), "week");
}

const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

type Cell = CellTemplateProps<User>;

// The users, a page at a time, with a check box per row ("select all"
// covers the page) and each row's actions menu at the end. The grid
// scrolls inside itself, never the page: at 375px it scrolls sideways
// inside its own frame. A new search or filter
// (`filterKey`) goes back to the first page. React's callbacks are outputs
// (`selectedChange`, `edit`, `delete`, `suspend`). The host is the grid's
// column, the pages below it.
//
// The cells React renders are templates here, declared below and handed to
// the columns with their context (the package's `templateContent`).
@Component({
    selector: "[fuiUsersGrid]",
    imports: [DATA_GRID, DataGridTemplate, AVATAR, Badge, UserActions],
    host: { class: "flex min-h-0 flex-1 flex-col gap-2" },
    template: `
        <ng-template #nameCell [dataGridTemplate]="cellContext" let-row="row">
            <span [class]="nameRow">
                <span fuiAvatarRoot aria-hidden="true" [class]="avatar">
                    <span fuiAvatarFallback [class]="avatarText">{{ initials(row.name) }}</span>
                </span>
                <span [class]="nameText">{{ row.name }}</span>
            </span>
        </ng-template>
        <ng-template #statusCell [dataGridTemplate]="cellContext" let-row="row">
            <span fuiBadge [class]="tones[row.status]">{{ row.status }}</span>
        </ng-template>
        <ng-template #actionsHeader [dataGridTemplate]="headerContext">
            <span [class]="hidden">Actions</span>
        </ng-template>
        <ng-template #actionsCell [dataGridTemplate]="cellContext" let-row="row">
            <div
                fuiUserActions
                [user]="row"
                (edit)="edit.emit($event)"
                (delete)="delete.emit($event)"
                (suspend)="suspend.emit($event)"
            ></div>
        </ng-template>
        <div
            fuiDataGridTemplateSimple
            [features]="features"
            [localRows]="local"
            [columns]="columns"
            [rowKey]="rowKey"
            rowSelection="multiple"
            [selectedRowKeys]="selected()"
            (selectedRowKeysChange)="selectedChange.emit($event)"
            [aria-labelledby]="labelledBy()"
            empty="No user matches this search."
            [class]="gridClass"
        ></div>
    `,
})
export class UsersGrid {
    readonly users = input.required<readonly User[]>();
    readonly filterKey = input.required<string>();
    readonly selected = input.required<readonly RowKey[]>();
    readonly labelledBy = input.required<string>();
    readonly selectedChange = output<readonly RowKey[]>();
    readonly edit = output<User>();
    readonly delete = output<User>();
    readonly suspend = output<User>();

    protected readonly features = features;
    protected readonly tones = TONES;
    protected readonly initials = initials;
    protected readonly nameRow = "flex items-center gap-2";
    protected readonly avatar = "size-6";
    protected readonly avatarText = "text-xs";
    protected readonly nameText = "font-medium";
    protected readonly hidden = "sr-only";
    protected readonly gridClass = "min-h-48 flex-1";
    protected readonly cellContext = contextOf<Cell>();
    protected readonly headerContext = contextOf<object>();
    private readonly nameCell =
        viewChild.required<TemplateRef<TemplateContext<Cell>>>("nameCell");
    private readonly statusCell =
        viewChild.required<TemplateRef<TemplateContext<Cell>>>("statusCell");
    private readonly actionsHeader =
        viewChild.required<TemplateRef<TemplateContext<object>>>(
            "actionsHeader",
        );
    private readonly actionsCell =
        viewChild.required<TemplateRef<TemplateContext<Cell>>>("actionsCell");

    // The same columns between renders, as the Root wants them: a row's
    // menu is a template of this component, which emits its outputs.
    protected readonly columns: Column<User, DataGridNode>[] = [
        {
            key: "name",
            name: "Name",
            width: 220,
            sortable: true,
            renderCell: (props) => templateContent(this.nameCell(), props),
        },
        {
            key: "email",
            name: "Email",
            width: 290,
            flex: 1,
            sortable: true,
        },
        { key: "role", name: "Role", width: 120, sortable: true },
        {
            key: "status",
            name: "Status",
            width: 130,
            sortable: true,
            renderCell: (props) => templateContent(this.statusCell(), props),
        },
        {
            key: "lastSeen",
            name: "Last active",
            width: 150,
            sortable: true,
            renderCell: ({ row }) => lastSeen(row.lastSeen),
        },
        {
            key: "actions",
            name: "",
            width: 72,
            renderHeaderCell: (props) =>
                templateContent(this.actionsHeader(), props),
            renderCell: (props) => templateContent(this.actionsCell(), props),
        },
    ];

    protected readonly local = injectLocalRows(this.users, this.columns, {
        features,
        pageSize: 10,
    });
    protected readonly rowKey = (user: User) => user.id;

    constructor() {
        // A new search or filter goes back to the first page; the first
        // render moves nothing.
        let filtered: string | undefined;
        effect(() => {
            const key = this.filterKey();
            if (filtered !== undefined && filtered !== key) {
                untracked(() => this.local.page.first());
            }
            filtered = key;
        });
    }
}
