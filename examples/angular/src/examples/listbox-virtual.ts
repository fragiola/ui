import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import {
    LISTBOX_VIRTUAL,
    type ListboxVirtualItem,
} from "#/components/ui/listbox-virtual";

// A list of 10,000 customers that renders only the rows in view: Tab into
// it, then End, Page Down or typing a name reach any of them, and Shift and
// Ctrl+A choose ranges and every customer, all of it kept in the form value.
// It is Listbox's twin: the same box and rows.
const CUSTOMERS: ListboxVirtualItem[] = Array.from(
    { length: 10_000 },
    (_, i) => ({
        value: `customer-${i + 1}`,
        label: `Customer ${String(i + 1).padStart(5, "0")}`,
        disabled: i % 97 === 3,
    }),
);

@Component({
    selector: "example-listbox-virtual",
    imports: [FIELD, LISTBOX_VIRTUAL],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-64">
                <label fuiFieldLabel id="customers-label">Customers</label>
                <div
                    fuiListboxVirtualRoot
                    #list="fuiListboxVirtualRoot"
                    [multiple]="true"
                    aria-labelledby="customers-label"
                    [items]="customers"
                    [value]="chosen()"
                    (valueChange)="setChosen($event)"
                    name="customers"
                    class="max-h-72"
                >
                    @for (row of list.rows(); track row.index) {
                        <div
                            fuiListboxItem
                            [fuiListboxVirtualRow]="row"
                            [value]="row.item.value"
                            [disabled]="row.item.disabled"
                        >{{ row.item.label }}</div>
                    }
                </div>
                <p fuiFieldDescription>{{ chosen().length.toLocaleString("en-US") }} of 10,000 chosen</p>
            </div>
        </div>
    `,
})
export default class ListboxVirtualExample {
    protected readonly customers = CUSTOMERS;
    protected readonly chosen = signal<readonly string[]>([]);

    protected setChosen(value: string | readonly string[] | null): void {
        this.chosen.set(Array.isArray(value) ? value : []);
    }
}
