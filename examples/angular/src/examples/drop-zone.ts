import {
    afterNextRender,
    Component,
    ElementRef,
    signal,
    viewChild,
} from "@angular/core";
import { DROP_ZONE } from "#/components/ui/drop-zone";

// A contacts import in the default look: the Simple template takes CSV
// files dropped on it, pasted on it (Ctrl or Cmd+V while it has the focus)
// or picked in the dialog a press opens (Enter, Space, a click). It keeps no
// files: the app lists what it was given, and the zone announces the app's
// text to a screen reader. While files are dragged over it the zone shows
// the dashed `ring` drop outline. Then the states a reader needs: that
// drag-over look, held on for the reader to see, and a disabled zone.

/** What `(fileDrop)` and `announcement` receive (the files, sorted by `accept`). */
type Dropped = { acceptedFiles: File[]; rejectedFiles: File[] };

@Component({
    selector: "example-drop-zone",
    imports: [DROP_ZONE],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-3">
                <div
                    fuiDropZoneTemplateSimple
                    accept=".csv"
                    hint="CSV files only"
                    [announcement]="announce"
                    (fileDrop)="take($event)"
                >
                    Drop contacts here or click to choose
                </div>
                <ul class="flex flex-col gap-1 text-sm">
                    @for (name of received(); track $index) {
                        <li>Imported {{ name }}</li>
                    }
                    @for (name of rejected(); track $index) {
                        <li class="palette-danger text-palette-accent">{{ name }} is not a CSV file.</li>
                    }
                    @if (received().length + rejected().length === 0) {
                        <li class="text-palette-accent/85">No contacts imported yet.</li>
                    }
                </ul>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
                    <div #held fuiDropZoneTemplateSimple class="w-60" hint="dragging files over it">
                        Drag-over
                    </div>
                    <div fuiDropZoneTemplateSimple class="w-60" disabled hint="disabled">
                        Uploads are paused
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class DropZoneExample {
    // The drag-over look held on: the primitive owns `data-drop-target` (a
    // host binding, written over an attribute in the template), so it is set
    // once the zone has rendered; nothing is dragged over it to change it.
    private readonly held = viewChild.required("held", {
        read: ElementRef<HTMLElement>,
    });

    constructor() {
        afterNextRender(() =>
            this.held().nativeElement.setAttribute("data-drop-target", ""),
        );
    }

    protected readonly received = signal<string[]>([]);
    protected readonly rejected = signal<string[]>([]);

    protected readonly announce = ({ acceptedFiles, rejectedFiles }: Dropped) =>
        `${acceptedFiles.length} imported, ${rejectedFiles.length} not a CSV file`;

    protected take({ acceptedFiles, rejectedFiles }: Dropped) {
        this.received.update((all) => [
            ...all,
            ...acceptedFiles.map((file) => file.name),
        ]);
        this.rejected.set(rejectedFiles.map((file) => file.name));
    }
}
