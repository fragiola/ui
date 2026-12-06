"use client";

import {
    createQueryBuilderModel,
    type QueryBuilderModel,
    type QueryDocument,
} from "@fragiola/query-builder-react";
import { CircleCheckIcon, PlusIcon, SaveIcon } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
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
import { Toast, type ToastData } from "#/ui/toast";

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
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Data03({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface @container flex w-full flex-col gap-6 bg-palette-base p-4 text-palette-contrast sm:p-6",
                    className,
                )}
            >
                <AudienceSegments />
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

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

function AudienceSegments() {
    const toasts = Toast.useToastManager<ToastData>();
    const titleId = useId();
    const nameInput = useRef<HTMLInputElement>(null);
    const builder = useRef<HTMLDivElement>(null);
    const [segments, setSegments] = useState(SEGMENTS);
    const [editing, setEditing] = useState<Editing>(() => ({
        id: SEGMENTS[0]?.id ?? NEW_SEGMENT.id,
        model: modelOf(SEGMENTS[0] ?? NEW_SEGMENT),
        key: 0,
    }));
    const [name, setName] = useState(SEGMENTS[0]?.name ?? "");
    const [nameError, setNameError] = useState("");
    const [rulesError, setRulesError] = useState("");
    const [query, setQuery] = useState<QueryDocument>(() =>
        editing.model.get("query-json"),
    );
    const [page, setPage] = useState(1);
    const [pending, setPending] = useState(false);

    const matching = useMemo(
        () => CUSTOMERS.filter((customer) => selects(customer, query.query)),
        [query],
    );

    const load = (segment: Segment) => {
        const model = modelOf(segment);
        setEditing((current) => ({
            id: segment.id,
            model,
            key: current.key + 1,
        }));
        setName(segment.name);
        setQuery(model.get("query-json"));
        setNameError("");
        setRulesError("");
        setPage(1);
        // What changed is the segment: the focus goes to its name.
        requestAnimationFrame(() => nameInput.current?.focus());
    };

    const change = (document: QueryDocument) => {
        setQuery(document);
        setPage(1);
        if (rulesError && editing.model.is("query-valid")) setRulesError("");
    };

    async function save() {
        const trimmed = name.trim();
        const nameProblem = trimmed ? "" : "Give the segment a name.";
        const rulesProblem = editing.model.is("query-valid")
            ? ""
            : "Some rules have no value: fill them in or remove them.";
        setNameError(nameProblem);
        setRulesError(rulesProblem);
        if (nameProblem) {
            nameInput.current?.focus();
            return;
        }
        if (rulesProblem) {
            // The first rule shown red: its value, else its first control.
            const rule = builder.current?.querySelector(
                "[data-query-builder-part=rule][data-invalid]",
            );
            (
                rule?.querySelector<HTMLElement>('input[aria-label="Value"]') ??
                rule?.querySelector<HTMLElement>("button, input")
            )?.focus();
            return;
        }
        setPending(true);
        const id =
            editing.id === NEW_SEGMENT.id
                ? `segment-${Date.now()}`
                : editing.id;
        const saved = await saveSegment({
            id,
            name: trimmed,
            query: editing.model.get("query-json"),
        });
        setPending(false);
        setSegments((all) =>
            all.some((each) => each.id === id)
                ? all.map((each) => (each.id === id ? saved : each))
                : [...all, saved],
        );
        setEditing((current) => ({ ...current, id }));
        setName(trimmed);
        toasts.add({
            title: "Segment saved",
            description: `${trimmed} selects ${matching.length} of ${CUSTOMERS.length} customers.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <>
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <Text.Heading id={titleId}>Audience segments</Text.Heading>
                    <p
                        aria-live="polite"
                        className="text-sm text-palette-accent/85"
                    >
                        <span className="font-medium text-palette-contrast tabular-nums">
                            {matching.length}
                        </span>{" "}
                        of {CUSTOMERS.length} customers match
                    </p>
                </div>
                <div className="flex w-full flex-wrap items-center gap-2 @xl:w-auto">
                    <SavedSegments
                        segments={segments}
                        value={
                            editing.id === NEW_SEGMENT.id ? null : editing.id
                        }
                        onLoad={load}
                    />
                    <Clickable.Button
                        variant="outline"
                        className="flex-1 @xl:flex-none"
                        onClick={() => load(NEW_SEGMENT)}
                    >
                        <PlusIcon />
                        New
                    </Clickable.Button>
                    <Clickable.Button
                        className="palette-neutral flex-1 @xl:flex-none"
                        disabled={pending}
                        onClick={save}
                    >
                        <SaveIcon />
                        {pending ? "Saving…" : "Save segment"}
                    </Clickable.Button>
                </div>
            </header>
            <div className="grid min-w-0 gap-6 @6xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @6xl:items-start">
                <SegmentEditor
                    ref={builder}
                    key={editing.key}
                    model={editing.model}
                    name={name}
                    nameError={nameError}
                    rulesError={rulesError}
                    nameInput={nameInput}
                    onNameChange={(next) => {
                        setName(next);
                        if (next.trim()) setNameError("");
                    }}
                    onQueryChange={change}
                />
                <SegmentResults
                    className="@6xl:col-start-2 @6xl:row-span-2 @6xl:row-start-1"
                    customers={matching}
                    page={page}
                    onPageChange={setPage}
                />
                <QueryPanel className="@6xl:col-start-1" query={query} />
            </div>
        </>
    );
}
