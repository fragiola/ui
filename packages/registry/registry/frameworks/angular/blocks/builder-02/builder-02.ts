import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    type ElementRef,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    createGridLayoutRef,
    type DropDetails,
    type Layout,
} from "@fragiola/grid-layout-angular";
import { TEXT } from "#/atoms/text";
import { FieldPalette } from "#/blocks/builder-02/components/field-palette";
import { FieldProperties } from "#/blocks/builder-02/components/field-properties";
import { FormCanvas } from "#/blocks/builder-02/components/form-canvas";
import { FormPreview } from "#/blocks/builder-02/components/form-preview";
import { SchemaDialog } from "#/blocks/builder-02/components/schema-dialog";
import { injectWide } from "#/blocks/builder-02/components/use-wide";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    type FormField,
    newField,
    START_FIELDS,
    START_LAYOUT,
} from "#/blocks/builder-02/data";
import { cn } from "#/lib/cn";
import { SPLITTER } from "#/ui/splitter";
import { TABS } from "#/ui/tabs";
import { TOAST } from "#/ui/toast";

// Builder 02 — a form the user assembles: a palette of fields to add to a
// one-column Grid Layout canvas and reorder (by drag or keyboard), a
// properties panel beside it in a Splitter for the selected field's label,
// placeholder, required and options, a preview tab with the working form,
// and the schema as JSON in a dialog. Below 900px of its own width the
// palette, the canvas and the properties stack in one scrolling column.
//
//   <div fuiBuilder02></div>
//
// The block owns the form: the fields by id, and their order as the
// canvas's layout (controlled). Saving the schema is the app's. The
// toasts' queue is the Provider's own (React's Toast.Provider), which the
// preview reads with injectToastManager().
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the hint's ids apart from another builder's. */
let ids = 0;

@Component({
    selector: "[fuiBuilder02]",
    imports: [
        FieldPalette,
        FieldProperties,
        FormCanvas,
        FormPreview,
        NgTemplateOutlet,
        SchemaDialog,
        SPLITTER,
        TABS,
        TEXT,
        TOAST,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider>
            <ng-template #palette>
                <aside fuiFieldPalette [gridLayoutRef]="gridLayoutRef" [nextId]="nextId()" [hintId]="hintId" (append)="append($event)"></aside>
            </ng-template>
            <ng-template #formCanvas>
                <div #canvas>
                    <section
                        fuiFormCanvas
                        [gridLayoutRef]="gridLayoutRef"
                        [layout]="layout()"
                        [fields]="fields()"
                        [selectedId]="selectedId()"
                        [hintId]="hintId"
                        (layoutChange)="layout.set($event)"
                        (select)="select($event)"
                        (remove)="remove($event)"
                        (dropped)="drop($event)"
                        (message)="message.set($event)"
                    ></section>
                </div>
            </ng-template>
            <ng-template #properties>
                <div #panel>
                    <aside fuiFieldProperties [field]="selected()" (fieldChange)="update($event)" (remove)="remove($event)"></aside>
                </div>
            </ng-template>
            <div fuiTabsRoot defaultValue="build" [class]="tabs" (valueChange)="tab.set($event)">
                <header [class]="header">
                    <div [class]="heading">
                        <h1 fuiTextHeading [class]="title">Form builder</h1>
                        <p role="status" [class]="status">{{ message() }}</p>
                    </div>
                    <div fuiTabsList aria-label="Builder views">
                        <button fuiTabsTab value="build">Build</button>
                        <button fuiTabsTab value="preview">Preview</button>
                        <span fuiTabsIndicator></span>
                    </div>
                    <span fuiSchemaDialog [fields]="ordered()"></span>
                </header>
                <div fuiTabsPanel value="build" [class]="buildPanel">
                    <!-- An inactive panel is not rendered (React's Tabs.Panel). -->
                    @if (tab() === "build") {
                        @if (wide()) {
                            <div [class]="row">
                                <div [class]="paletteColumn">
                                    <ng-container [ngTemplateOutlet]="palette" />
                                </div>
                                <div fuiSplitterTemplateSimple [class]="splitter">
                                    <ng-template>
                                        <div fuiSplitterPanel id="canvas" minSize="40%">
                                            <div [class]="scroll">
                                                <ng-container [ngTemplateOutlet]="formCanvas" />
                                            </div>
                                        </div>
                                    </ng-template>
                                    <ng-template>
                                        <div fuiSplitterPanel id="properties" defaultSize="38%" minSize="28%">
                                            <div [class]="scroll">
                                                <ng-container [ngTemplateOutlet]="properties" />
                                            </div>
                                        </div>
                                    </ng-template>
                                </div>
                            </div>
                        } @else {
                            <div [class]="column">
                                <div [class]="paletteRow">
                                    <ng-container [ngTemplateOutlet]="palette" />
                                </div>
                                <ng-container [ngTemplateOutlet]="formCanvas" />
                                <div [class]="propertiesRow">
                                    <ng-container [ngTemplateOutlet]="properties" />
                                </div>
                            </div>
                        }
                    }
                </div>
                <div fuiTabsPanel value="preview" [class]="previewPanel">
                    @if (tab() === "preview") {
                        <div fuiFormPreview [fields]="ordered()"></div>
                    }
                </div>
            </div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Builder02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly tabs = "flex min-h-0 flex-1 flex-col gap-0";
    protected readonly header =
        "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3";
    protected readonly heading = "flex min-w-0 flex-1 basis-48 flex-col";
    protected readonly title = "text-lg";
    protected readonly status = "min-h-5 text-sm text-palette-accent/85";
    protected readonly buildPanel = "min-h-0 flex-1";
    protected readonly previewPanel = "min-h-0 flex-1 overflow-auto p-4";
    protected readonly row = "flex h-full min-h-0";
    protected readonly paletteColumn =
        "w-60 shrink-0 overflow-auto border-e border-palette-line";
    protected readonly splitter = "h-full min-w-0 flex-1";
    protected readonly scroll = "h-full overflow-auto";
    protected readonly column = "flex h-full flex-col overflow-auto";
    protected readonly paletteRow = "border-b border-palette-line";
    protected readonly propertiesRow = "border-t border-palette-line";

    protected readonly gridLayoutRef = createGridLayoutRef();
    protected readonly wide = injectWide(900);
    protected readonly hintId = `builder-02-hint-${++ids}`;
    // Replaced, never mutated (as React's state).
    protected readonly fields = signal<Record<string, FormField>>(START_FIELDS);
    protected readonly layout = signal<Layout>(START_LAYOUT);
    protected readonly selectedId = signal<string | undefined>(undefined);
    protected readonly next = signal(Object.keys(START_FIELDS).length + 1);
    protected readonly message = signal("");
    protected readonly tab = signal<unknown>("build");
    private readonly canvas = viewChild<ElementRef<HTMLDivElement>>("canvas");
    private readonly panel = viewChild<ElementRef<HTMLDivElement>>("panel");

    protected readonly ordered = computed(() => {
        const fields = this.fields();
        return [...this.layout()]
            .sort((a, b) => a.y - b.y)
            .flatMap((item) =>
                fields[item.id] ? [fields[item.id] as FormField] : [],
            );
    });
    protected readonly nextId = computed(() => `field-${this.next()}`);
    protected readonly selected = computed(() => {
        const id = this.selectedId();
        return id ? this.fields()[id] : undefined;
    });

    #created(id: string, kind: FieldKind): void {
        this.fields.update((all) => ({ ...all, [id]: newField(id, kind) }));
        this.selectedId.set(id);
        this.next.update((n) => n + 1);
        this.message.set(
            `${FIELD_KINDS[kind].title} field added. Its properties are open.`,
        );
    }

    protected drop({ item, data }: DropDetails): void {
        this.#created(item.id, data as FieldKind);
    }

    protected append(kind: FieldKind): void {
        const layout = this.layout();
        const bottom = Math.max(0, ...layout.map((item) => item.y + item.h));
        const id = this.nextId();
        this.layout.set([
            ...layout,
            { id, x: 0, y: bottom, w: 1, h: FIELD_ROWS },
        ]);
        this.#created(id, kind);
    }

    protected remove(id: string): void {
        const label = this.fields()[id]?.label || "Field";
        this.layout.update((layout) => layout.filter((item) => item.id !== id));
        this.fields.update(({ [id]: _removed, ...rest }) => rest);
        if (this.selectedId() === id) this.selectedId.set(undefined);
        this.message.set(`${label} removed.`);
        // The focus was on a button of the removed field: it goes to the
        // first card's handle, so the keyboard stays on the canvas.
        requestAnimationFrame(() => {
            const canvas = this.canvas()?.nativeElement;
            const handle = canvas?.querySelector<HTMLElement>(
                "[data-grid-layout-part=drag-handle]",
            );
            // No card left: back to the first drag source.
            const source = canvas?.ownerDocument.querySelector<HTMLElement>(
                "[data-slot=grid-layout-drag-source]",
            );
            (handle ?? source)?.focus();
        });
    }

    // Editing a field moves the focus to its label in the properties panel
    // (below the canvas on a phone, scrolled to).
    protected select(id: string | undefined): void {
        this.selectedId.set(id);
        if (!id) return;
        requestAnimationFrame(() =>
            this.panel()
                ?.nativeElement.querySelector<HTMLElement>("input")
                ?.focus(),
        );
    }

    protected update(field: FormField): void {
        this.fields.update((all) => ({ ...all, [field.id]: field }));
    }
}
