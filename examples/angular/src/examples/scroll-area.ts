import { Component } from "@angular/core";
import { SCROLL_AREA } from "#/components/ui/scroll-area";
import { Separator } from "#/components/ui/separator";

// Two boxes that scroll natively — wheel, keys, touch, find in page — with
// thin scrollbars of their own, shown while the pointer is over the box or it
// scrolls: a release list that scrolls down, and a row of covers that
// scrolls sideways (and starts at the right in RTL). Each box names its
// viewport as a region, so a keyboard user can reach and scroll it.
const RELEASES = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0`);

const COVERS = [
    { title: "Field notes", by: "Ana Ruiz" },
    { title: "Night trains", by: "Kenji Mori" },
    { title: "Salt and stone", by: "Lena Berg" },
    { title: "Open water", by: "Tomás Silva" },
    { title: "The long table", by: "Maya Cohen" },
    { title: "North light", by: "Iris Lund" },
];

@Component({
    selector: "example-scroll-area",
    imports: [SCROLL_AREA, Separator],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-wrap items-start gap-6 bg-palette-base text-palette-contrast">
            <div
                fuiScrollAreaTemplateSimple
                aria-label="Releases"
                class="h-72 w-48 rounded-lg border border-palette-line"
            >
                <div class="p-4">
                    <h4 class="mb-4 text-sm font-medium">Releases</h4>
                    @for (release of releases; track release; let i = $index) {
                        <div>
                            @if (i > 0) {
                                <div fuiSeparator class="my-2"></div>
                            }
                            <div class="text-sm">{{ release }}</div>
                        </div>
                    }
                </div>
            </div>

            <div
                fuiScrollAreaTemplateSimple
                aria-label="Covers"
                class="w-80 max-w-full rounded-lg border border-palette-line"
            >
                <div class="flex w-max gap-4 p-4">
                    @for (cover of covers; track cover.title) {
                        <figure class="w-32 shrink-0">
                            <div class="aspect-3/4 rounded-md bg-palette-line"></div>
                            <figcaption class="pt-2 text-xs text-palette-accent/85">
                                <span class="font-medium text-palette-contrast">{{ cover.title }}</span> {{ cover.by }}
                            </figcaption>
                        </figure>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ScrollAreaExample {
    protected readonly releases = RELEASES;
    protected readonly covers = COVERS;
}
