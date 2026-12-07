import { Component } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import {
    SELECT_VIRTUAL,
    type SelectItemData,
} from "#/components/ui/select-virtual";

// A select over 10,000 products that renders only the options in view:
// End highlights the last product, typing jumps to a name, and the
// highlighted option scrolls into view. It is Select's twin — the same
// trigger, popup and options — and is Fragiola Primitives' Select on every
// base, so it is named by its label (`aria-labelledby`).
const PRODUCTS: SelectItemData[] = Array.from({ length: 10_000 }, (_, i) => ({
    value: `sku-${i + 1}`,
    label: `SKU ${String(i + 1).padStart(5, "0")}`,
}));

@Component({
    selector: "example-select-virtual",
    imports: [FIELD, SELECT_VIRTUAL],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-60">
                <label fuiFieldLabel id="product-label">Product</label>
                <ng-container fuiSelectVirtualRoot [items]="products" name="product">
                    <button
                        fuiSelectVirtualTrigger
                        id="product-trigger"
                        aria-labelledby="product-label product-trigger"
                    >
                        <span fuiSelectVirtualValue placeholder="Select a product"></span>
                    </button>
                    <ng-template fuiSelectVirtualContent [class]="'max-h-80'">
                        <div fuiSelectVirtualList #list="fuiSelectVirtualList">
                            @for (row of list.rows(); track row.index) {
                                <div fuiSelectVirtualItem [row]="row" [value]="row.item.value">{{ row.item.label }}</div>
                            }
                        </div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class SelectVirtualExample {
    protected readonly products = PRODUCTS;
}
