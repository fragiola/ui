import {
    Component,
    computed,
    type ElementRef,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { LucideSearchX } from "@lucide/angular";
import {
    iconOf,
    STEP_DRAG_TYPE,
} from "#/blocks/builder-04/components/step-format";
import { StepIcon } from "#/blocks/builder-04/components/step-icon";
import {
    KIND_ORDER,
    KINDS,
    STEP_TEMPLATES,
    type StepTemplate,
} from "#/blocks/builder-04/data";
import { foundation } from "#/families/foundation";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";
import { EMPTY } from "#/ui/empty";
import { FIELD } from "#/ui/field";
import { Kbd } from "#/ui/kbd";
import { SEARCH_FIELD } from "#/ui/search-field";

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    "flex w-full cursor-grab items-center gap-3 rounded-md px-2 py-1.5 text-start text-sm transition-colors duration-150 active:cursor-grabbing",
);

/** Each palette's ids apart from another's (React's useId). */
let palettes = 0;

// The steps to add, by kind, with a search over their names, what they do
// and their kind. Each is a button: a press (or Enter) adds the step in the
// middle of the canvas's view, and a drag drops it where it is let go.
// React's `onAdd` is the `(add)` output; its `searchRef` is `focusSearch()`.
@Component({
    selector: "[fuiStepPalette]",
    imports: [EMPTY, FIELD, Kbd, LucideSearchX, SEARCH_FIELD, StepIcon],
    host: { class: "contents" },
    template: `
        <aside [attr.aria-labelledby]="titleId" [class]="root">
            <h2 [id]="titleId" [class]="title">Steps</h2>
            <div fuiFieldRow>
                <div fuiSearchFieldRoot [(value)]="searched">
                    <span fuiSearchFieldIcon></span>
                    <input #search fuiSearchFieldInput aria-label="Search steps" placeholder="Search steps…" />
                    <button fuiSearchFieldClearButton aria-label="Clear search"></button>
                </div>
            </div>
            @if (shown().length === 0) {
                <div fuiEmptyRoot>
                    <div fuiEmptyHeader>
                        <span fuiEmptyIcon><svg lucideSearchX aria-hidden="true"></svg></span>
                        <h3 fuiEmptyTitle>No step matches</h3>
                        <p fuiEmptyDescription>Try a trigger, an action, a condition or a delay.</p>
                    </div>
                </div>
            } @else {
                @for (group of groups(); track group.kind) {
                    <section [attr.aria-labelledby]="groupId(group.kind)" [class]="section">
                        <h3 [id]="groupId(group.kind)" [class]="heading">{{ kindOf(group.kind).group }}</h3>
                        <ul [class]="list">
                            @for (template of group.templates; track template.id) {
                                <li>
                                    <button
                                        type="button"
                                        draggable="true"
                                        [attr.aria-describedby]="hintId"
                                        [class]="item"
                                        (click)="add.emit(template)"
                                        (dragstart)="dragStart($event, template)"
                                    >
                                        <span fuiStepIcon [kind]="template.kind" [icon]="iconOf(template)"></span>
                                        <span [class]="words">
                                            <span [class]="name">{{ template.title }}</span>
                                            <span [class]="description">{{ template.description }}</span>
                                        </span>
                                    </button>
                                </li>
                            }
                        </ul>
                    </section>
                }
            }
            <p [id]="hintId" [class]="hint">
                Press a step to add it to the canvas, or drag it into place. On the canvas, <kbd fuiKbd>Tab</kbd> walks the steps, the arrows move one and <kbd fuiKbd>Delete</kbd> removes it; <kbd fuiKbd>Enter</kbd> on a handle starts a connection.
            </p>
        </aside>
    `,
})
export class StepPalette {
    readonly add = output<StepTemplate>();
    readonly #id = `builder-04-steps-${++palettes}`;
    protected readonly titleId = `${this.#id}-title`;
    protected readonly hintId = `${this.#id}-hint`;
    protected readonly searched = signal("");
    protected readonly shown = computed(() => {
        const query = this.searched();
        const words = query.trim().toLowerCase();
        return STEP_TEMPLATES.filter((template) =>
            `${template.title} ${template.description} ${KINDS[template.kind].title}`
                .toLowerCase()
                .includes(words),
        );
    });
    protected readonly groups = computed(() =>
        KIND_ORDER.map((kind) => ({
            kind,
            templates: this.shown().filter((t) => t.kind === kind),
        })).filter((group) => group.templates.length > 0),
    );
    protected readonly iconOf = iconOf;
    protected readonly item = item;
    protected readonly root = "flex flex-col gap-3 p-4";
    protected readonly title = "text-sm font-medium";
    protected readonly section = "flex flex-col gap-1";
    protected readonly heading = menu.label();
    protected readonly list = "flex flex-col gap-0.5";
    protected readonly words = "flex min-w-0 flex-col";
    protected readonly name = "font-medium";
    protected readonly description = "text-xs text-palette-accent/85";
    protected readonly hint = "text-xs text-palette-accent/85";
    private readonly search =
        viewChild.required<ElementRef<HTMLInputElement>>("search");

    /** Moves the focus to the search (React's `searchRef`). */
    focusSearch(): void {
        this.search().nativeElement.focus();
    }

    protected groupId(kind: string): string {
        return `${this.titleId}-${kind}`;
    }

    protected kindOf(kind: keyof typeof KINDS) {
        return KINDS[kind];
    }

    protected dragStart(event: DragEvent, template: StepTemplate): void {
        if (!event.dataTransfer) return;
        event.dataTransfer.setData(STEP_DRAG_TYPE, template.id);
        event.dataTransfer.effectAllowed = "copy";
    }
}
