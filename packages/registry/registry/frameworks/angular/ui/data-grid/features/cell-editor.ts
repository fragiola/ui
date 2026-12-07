import {
    Component,
    computed,
    effect,
    inject,
    input,
    untracked,
} from "@angular/core";
import type {
    DataGridNode,
    EditCellRenderProps,
} from "@fragiola/data-grid-angular";
import { FieldRoot as FieldRootPrimitive } from "@fragiola/primitives-angular/field";
import { Input } from "#/atoms/fields";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { FIELD, FieldRoot } from "#/ui/field";

// A text editor for an edited cell (editing()), in Angular (React's:
// ui/data-grid/features/cell-editor.tsx): what a column's `renderEditCell`
// renders, given the props it receives — the package's idiom, a template
// with its context:
//
//   <ng-template #editor [dataGridTemplate]="editContext" let-edit>
//     <div fuiDataGridCellEditor [edit]="edit"></div>
//   </ng-template>
//   renderEditCell: (edit) => templateContent(this.editor, edit)
//
// The registry's Input in a Field frame (rule 3), as large as its cell: the
// consumer's element is the Field.Root (the registry's, `invalid` its
// input), wearing `sheet.editor` beside the field's root. It shows the draft and changes it as you type; an
// edit started by typing starts from that key, as a spreadsheet does. The
// keys are the package's: Enter commits and moves down, Tab commits and
// moves across, Escape cancels, a press outside commits. `invalid` marks the
// field danger and keeps Enter and Tab from committing; a press outside
// still commits, so the app's `(cellEdit)` checks the value it writes. The
// field carries the edit's editor attribute (`editorProps`), so the grid
// knows it as this edit's. Named after its column unless given an
// `aria-label`. `type` is the input's ("text" unless given); `class` goes to
// the input. The value committed is the draft, a string: the app's
// `(cellEdit)` writes it into its rows.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiDataGridCellEditor]",
    imports: [FIELD, Input],
    hostDirectives: [FieldRoot],
    host: {
        "data-slot": "data-grid-cell-editor",
        "[attr.data-grid-editor]": "edit().editorProps['data-grid-editor']",
        "[class]": "rootClass",
    },
    template: `<div fuiFieldRow [class]="frame"><input fuiInput [attr.type]="type()" [attr.aria-label]="label()" [attr.aria-invalid]="isInvalid() || null" [value]="text()" (valueChange)="edit().onChange($event)" (keydown)="keydown($event)" [class]="controlClass()" /></div>`,
})
export class DataGridCellEditor<TRow = unknown> {
    /** The edit's props, as the column's `renderEditCell` gets them. */
    readonly edit = input.required<EditCellRenderProps<TRow, DataGridNode>>();
    /** The input's type: "text" unless given ("number", "email", "date"…). */
    readonly type = input("text");
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });

    // Field.Root's own primitive: its `invalid`
    readonly #fieldRoot = inject(FieldRootPrimitive);

    protected readonly rootClass = sheet.editor();
    protected readonly frame = sheet.editorFrame();
    protected readonly isInvalid = computed(
        () => this.#fieldRoot.invalid() === true,
    );
    protected readonly text = computed(() => String(this.edit().value ?? ""));
    protected readonly label = computed(() => {
        const column = this.edit().column;
        return this.ariaLabel() ?? column.name ?? column.key;
    });
    protected readonly controlClass = computed(() =>
        cn(sheet.editorControl(), this.userClass()),
    );

    readonly #startKey = computed(() => this.edit().startKey);
    readonly #onChange = computed(() => this.edit().onChange);

    constructor() {
        // an edit started by typing starts from that key
        effect(() => {
            const startKey = this.#startKey();
            const onChange = this.#onChange();
            if (startKey !== undefined) untracked(() => onChange(startKey));
        });
    }

    // its own keys run before the grid's: a refused draft is never committed
    protected keydown(event: KeyboardEvent): void {
        if (
            this.isInvalid() &&
            (event.key === "Enter" || event.key === "Tab")
        ) {
            event.preventDefault();
        }
    }
}
