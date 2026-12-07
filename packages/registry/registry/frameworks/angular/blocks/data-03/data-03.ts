import {
    afterNextRender,
    Component,
    computed,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    createQueryBuilderModel,
    type QueryBuilderModel,
    type QueryDocument,
} from "@fragiola/query-builder-angular";
import { LucideCircleCheck, LucidePlus, LucideSave } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { QueryPanel } from "#/blocks/data-03/components/query-panel";
import { SavedSegments } from "#/blocks/data-03/components/saved-segments";
import { SegmentEditor } from "#/blocks/data-03/components/segment-editor";
import { SegmentResults } from "#/blocks/data-03/components/segment-results";
import {
    CUSTOMERS,
    FIELDS,
    hasValue,
    NEW_SEGMENT,
    SEGMENTS,
    type Segment,
    saveSegment,
    selects,
} from "#/blocks/data-03/data";
import { cn } from "#/lib/cn";
import {
    injectToastManager,
    type ToastData,
    ToastProvider,
    ToastTemplateSimple,
} from "#/ui/toast";

// Data 03 — an audience segment builder: a segment's name and its query on
// the Query Builder over a customers schema (text, number, date, enum and
// boolean fields, nested groups, NOT, drag and drop to reorder), the live
// count and the matching customers in a table with pages, and the query as
// SQL and MongoDB, each with a copy button. "Save segment" checks the name
// and every rule (a rule without a value is red) before it saves and ends
// in a toast; the saved segments load back into the builder. From 72rem
// the results stand beside the builder; narrower they go under it.
// Everything runs on the fixtures in `data.ts`.
//
// A component on the consumer's element (`<div fuiData03>`), the block's
// root, which is also the toasts' Provider; its one input is `class`, the
// palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: a unique id per heading. */
let ids = 0;

const modelOf = (segment: Segment) =>
    createQueryBuilderModel(segment.query, {
        fields: FIELDS,
        validator: hasValue,
    });

type Editing = {
    /** the saved segment shown, or `new` */
    id: string;
    model: QueryBuilderModel;
    /** a new key for every segment loaded: the builder starts over */
    key: number;
};

@Component({
    selector: "[fuiData03]",
    imports: [
        LucidePlus,
        LucideSave,
        CLICKABLE,
        TEXT,
        ToastTemplateSimple,
        QueryPanel,
        SavedSegments,
        SegmentEditor,
        SegmentResults,
    ],
    hostDirectives: [ToastProvider],
    host: { "[class]": "classes()" },
    template: `
        <header [class]="header">
            <div [class]="intro">
                <h1 fuiTextHeading [id]="titleId">Audience segments</h1>
                <p aria-live="polite" [class]="summary">
                    <span [class]="count">{{ matching().length }}</span>
                    of {{ total }} customers match
                </p>
            </div>
            <div [class]="actions">
                <div fuiSavedSegments [segments]="segments()" [value]="savedId()" (load)="load($event)"></div>
                <button fuiClickableButton variant="outline" [class]="secondary" (click)="load(newSegment)">
                    <svg lucidePlus></svg>
                    New
                </button>
                <button fuiClickableButton [class]="primary" [disabled]="pending()" (click)="save()">
                    <svg lucideSave></svg>
                    {{ pending() ? "Saving…" : "Save segment" }}
                </button>
            </div>
        </header>
        <div [class]="grid">
            @for (key of [editing().key]; track key) {
                <div
                    fuiSegmentEditor
                    [model]="editing().model"
                    [name]="name()"
                    [nameError]="nameError()"
                    [rulesError]="rulesError()"
                    (nameChange)="rename($event)"
                    (queryChange)="change($event)"
                ></div>
            }
            <div
                fuiSegmentResults
                [class]="results"
                [customers]="matching()"
                [page]="page()"
                (pageChange)="page.set($event)"
            ></div>
            <div fuiQueryPanel [class]="queryPanel" [query]="query()"></div>
        </div>
        <div fuiToastTemplateSimple></div>
    `,
})
export class Data03 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex w-full flex-col gap-6 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-end justify-between gap-4";
    protected readonly intro = "flex flex-col gap-1";
    protected readonly summary = "text-sm text-palette-accent/85";
    protected readonly count = "font-medium text-palette-contrast tabular-nums";
    protected readonly actions =
        "flex w-full flex-wrap items-center gap-2 @xl:w-auto";
    protected readonly secondary = "flex-1 @xl:flex-none";
    protected readonly primary = "palette-neutral flex-1 @xl:flex-none";
    protected readonly grid =
        "grid min-w-0 gap-6 @6xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @6xl:items-start";
    protected readonly results =
        "@6xl:col-start-2 @6xl:row-span-2 @6xl:row-start-1";
    protected readonly queryPanel = "@6xl:col-start-1";

    private readonly toasts = injectToastManager<ToastData>();
    private readonly injector = inject(Injector);
    private readonly editor = viewChild(SegmentEditor);
    protected readonly titleId = `data-03-title-${++ids}`;
    protected readonly total = CUSTOMERS.length;
    protected readonly newSegment = NEW_SEGMENT;

    protected readonly segments = signal(SEGMENTS);
    protected readonly editing = signal<Editing>({
        id: SEGMENTS[0]?.id ?? NEW_SEGMENT.id,
        model: modelOf(SEGMENTS[0] ?? NEW_SEGMENT),
        key: 0,
    });
    protected readonly name = signal(SEGMENTS[0]?.name ?? "");
    protected readonly nameError = signal("");
    protected readonly rulesError = signal("");
    protected readonly query = signal<QueryDocument>(
        this.editing().model.get("query-json"),
    );
    protected readonly page = signal(1);
    protected readonly pending = signal(false);

    protected readonly matching = computed(() =>
        CUSTOMERS.filter((customer) => selects(customer, this.query().query)),
    );
    protected readonly savedId = computed(() =>
        this.editing().id === NEW_SEGMENT.id ? null : this.editing().id,
    );

    protected load(segment: Segment): void {
        const model = modelOf(segment);
        this.editing.update((current) => ({
            id: segment.id,
            model,
            key: current.key + 1,
        }));
        this.name.set(segment.name);
        this.query.set(model.get("query-json"));
        this.nameError.set("");
        this.rulesError.set("");
        this.page.set(1);
        // What changed is the segment: the focus goes to its name, once
        // the builder started over.
        afterNextRender(() => this.editor()?.focusName(), {
            injector: this.injector,
        });
    }

    protected rename(next: string): void {
        this.name.set(next);
        if (next.trim()) this.nameError.set("");
    }

    protected change(document: QueryDocument): void {
        this.query.set(document);
        this.page.set(1);
        if (this.rulesError() && this.editing().model.is("query-valid"))
            this.rulesError.set("");
    }

    protected async save(): Promise<void> {
        const trimmed = this.name().trim();
        const editing = this.editing();
        const nameProblem = trimmed ? "" : "Give the segment a name.";
        const rulesProblem = editing.model.is("query-valid")
            ? ""
            : "Some rules have no value: fill them in or remove them.";
        this.nameError.set(nameProblem);
        this.rulesError.set(rulesProblem);
        if (nameProblem) {
            this.editor()?.focusName();
            return;
        }
        if (rulesProblem) {
            this.editor()?.focusInvalidRule();
            return;
        }
        this.pending.set(true);
        const id =
            editing.id === NEW_SEGMENT.id
                ? `segment-${Date.now()}`
                : editing.id;
        const saved = await saveSegment({
            id,
            name: trimmed,
            query: editing.model.get("query-json"),
        });
        this.pending.set(false);
        this.segments.update((all) =>
            all.some((each) => each.id === id)
                ? all.map((each) => (each.id === id ? saved : each))
                : [...all, saved],
        );
        this.editing.update((current) => ({ ...current, id }));
        this.name.set(trimmed);
        this.toasts.add({
            title: "Segment saved",
            description: `${trimmed} selects ${this.matching().length} of ${CUSTOMERS.length} customers.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
