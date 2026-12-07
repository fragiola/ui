import { Component, signal, type TemplateRef, viewChild } from "@angular/core";
import {
    type Column,
    contextOf,
    DataGridCellContent,
    type DataGridNode,
    DataGridTemplate,
    type EditCellRenderProps,
    type TemplateContext,
    templateContent,
} from "@fragiola/data-grid-angular";
import { columnPinning } from "@fragiola/data-grid-angular/column-pinning";
import { columnResize } from "@fragiola/data-grid-angular/column-resize";
import {
    type CellEditEvent,
    editing,
} from "@fragiola/data-grid-angular/editing";
import { filtering } from "@fragiola/data-grid-angular/filtering";
import { injectLocalRows } from "@fragiola/data-grid-angular/local";
import { navigation } from "@fragiola/data-grid-angular/navigation";
import { sorting } from "@fragiola/data-grid-angular/sorting";
import { CLICKABLE } from "#/components/atoms/clickable";
import { DATA_GRID } from "#/components/ui/data-grid";

// A people directory composed from the parts, for what Template.Simple does
// not do: a toolbar outside the grid (a count and "Clear filters"), the
// name pinned at the start and the office at the end (scroll sideways:
// they stay, with a shadow on their edge), a filter under each name (a
// select for the enumerated columns), every column resizable (drag a
// header's edge, or F2 then Tab to it and use the arrows), and the title
// and email edited in place — Enter, F2, typing or a double click; an
// email without "@" is refused: the field turns danger and the edit stays
// open (a click outside ends it, and the app writes no such email). The
// app keeps the people and writes each edit. Copy it and change
// what your app needs.

type Person = {
    id: number;
    name: string;
    title: string;
    team: string;
    email: string;
    phone: string;
    office: string;
};

type Edit = EditCellRenderProps<Person, DataGridNode>;

const FIRST = [
    "Ada",
    "Grace",
    "Alan",
    "Edsger",
    "Barbara",
    "Donald",
    "Frances",
    "Ken",
];
const LAST = [
    "Lovelace",
    "Hopper",
    "Turing",
    "Dijkstra",
    "Liskov",
    "Knuth",
    "Allen",
    "Thompson",
];
const TEAMS = ["Platform", "Payments", "Design", "Research"];
const OFFICES = ["Lisbon", "Recife", "Tokyo"];
const TITLES = ["Engineer", "Senior engineer", "Designer", "Manager"];

const PEOPLE: Person[] = Array.from({ length: 300 }, (_, i) => {
    const first = FIRST[i % FIRST.length] ?? "";
    const last = LAST[(i * 3) % LAST.length] ?? "";
    return {
        id: i + 1,
        name: `${first} ${last}`,
        title: TITLES[(i * 5) % TITLES.length] ?? "",
        team: TEAMS[(i * 7) % TEAMS.length] ?? "",
        email: `${first}.${last}${i + 1}@example.com`.toLowerCase(),
        phone: `+1 555 ${String(1000 + ((i * 37) % 9000)).padStart(4, "0")}`,
        office: OFFICES[i % OFFICES.length] ?? "",
    };
});

// Made once: a grid installs its features when it mounts.
const features = [
    navigation(),
    sorting(),
    filtering(),
    editing(),
    columnResize(),
    columnPinning(),
];

@Component({
    selector: "example-data-grid-people-directory",
    imports: [CLICKABLE, DATA_GRID, DataGridTemplate, DataGridCellContent],
    host: { class: "contents" },
    template: `
        <div class="flex h-full min-h-0 w-full flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
                <p class="text-sm text-palette-accent/85" data-testid="count">{{ local.filteredCount }} of {{ people().length }} people</p>
                <button fuiClickableButton size="sm" variant="outline" (click)="local.filter.clear()">Clear filters</button>
            </div>
            <div
                fuiDataGridRoot
                [features]="features"
                [localRows]="local"
                [columns]="columns"
                [rowKey]="rowKey"
                (cellEdit)="edited($event)"
                class="min-h-0 flex-1"
            >
                <ng-template #titleEditor [dataGridTemplate]="editContext" let-edit
                    ><div fuiDataGridCellEditor [edit]="edit"></div
                ></ng-template>
                <ng-template #emailEditor [dataGridTemplate]="editContext" let-edit
                    ><div fuiDataGridCellEditor [edit]="edit" type="email" [invalid]="!isEmail(edit.value)"></div
                ></ng-template>
                <div fuiDataGridGrid aria-label="People">
                    <div fuiDataGridHeader>
                        <div fuiDataGridHeaderRow>
                            <!-- a header cell: its name and sort arrow, its filter, its resizer -->
                            <ng-template [fuiDataGridHeaderCells]="columns" let-cell>
                                <!-- named by its title alone: its name would otherwise take the filter's text in -->
                                <div [fuiDataGridHeaderCell]="cell" [attr.aria-labelledby]="'people-title-' + cell.key">
                                    <span fuiDataGridHeaderLabel
                                        ><span fuiDataGridHeaderTitle [id]="'people-title-' + cell.key"><ng-container *dataGridCellContent /></span
                                        ><span fuiDataGridSortIndicator [cell]="cell"></span
                                    ></span>
                                    <div fuiDataGridHeaderFilter [cell]="cell"></div>
                                    <div fuiDataGridColumnResizer [cell]="cell"></div>
                                </div>
                            </ng-template>
                        </div>
                    </div>
                    <div fuiDataGridBody>
                        <ng-template [fuiDataGridRows]="columns" let-row>
                            <div [fuiDataGridRow]="row">
                                <ng-template [fuiDataGridCells]="columns" let-cell>
                                    <div [fuiDataGridCell]="cell"></div>
                                </ng-template>
                            </div>
                        </ng-template>
                    </div>
                    <div fuiDataGridEmpty>No one matches these filters.</div>
                </div>
            </div>
        </div>
    `,
})
export default class DataGridPeopleDirectory {
    protected readonly features = features;
    protected readonly editContext = contextOf<Edit>();
    private readonly titleEditor =
        viewChild.required<TemplateRef<TemplateContext<Edit>>>("titleEditor");
    private readonly emailEditor =
        viewChild.required<TemplateRef<TemplateContext<Edit>>>("emailEditor");

    protected readonly columns: Column<Person, DataGridNode>[] = [
        {
            key: "name",
            name: "Name",
            width: 180,
            pinned: "start",
            sortable: true,
            resizable: true,
        },
        {
            key: "title",
            name: "Title",
            width: 170,
            sortable: true,
            resizable: true,
            editable: true,
            renderEditCell: (edit) => templateContent(this.titleEditor(), edit),
        },
        {
            key: "team",
            name: "Team",
            width: 150,
            sortable: true,
            resizable: true,
            meta: { filterOptions: TEAMS },
        },
        {
            key: "email",
            name: "Email",
            width: 260,
            resizable: true,
            editable: true,
            renderEditCell: (edit) => templateContent(this.emailEditor(), edit),
        },
        { key: "phone", name: "Phone", width: 150, resizable: true },
        {
            key: "office",
            name: "Office",
            width: 130,
            pinned: "end",
            sortable: true,
            resizable: true,
            meta: { filterOptions: OFFICES },
        },
    ];

    protected readonly people = signal(PEOPLE);
    protected readonly local = injectLocalRows(this.people, this.columns, {
        features,
    });
    protected readonly rowKey = (person: Person) => person.id;

    protected isEmail(value: unknown): boolean {
        return String(value).includes("@");
    }

    // the Root's `(cellEdit)` is any row's: these are people
    protected edited({ row, columnKey, value }: CellEditEvent<unknown>): void {
        const person = row as Person;
        // the editor keeps Enter and Tab from committing a refused email; a
        // click outside still commits, so the app checks what it writes
        const text = String(value);
        if (columnKey === "email" && !text.includes("@")) return;
        this.people.update((current) =>
            current.map((entry) =>
                entry.id === person.id
                    ? { ...entry, [columnKey]: text }
                    : entry,
            ),
        );
    }
}
