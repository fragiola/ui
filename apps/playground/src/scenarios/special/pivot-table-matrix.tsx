import type {
    FieldConfig,
    PivotTableDocumentJson,
} from "@fragiola/pivot-table-react";
import { PivotTable } from "#/components/ui/pivot-table";

// The same pivot under each condition, beside the default: a palette class
// on the root (the template's className: the head, the totals, the chips
// and the rings take it), each density (the rows, the chips and the
// indentation follow the spacing scale), right-to-left (the row headers at
// the right, the chevrons mirrored, the indentation from the right), and the
// other design axes on a frame. Europe is collapsed and a filter applies to
// the channel in every frame: a turned chevron, a checked funnel. Drag a
// field to see the drop line. Dark comes from the toolbar.

const SALES = [
    ["Europe", "France", "Online", 2024, 1200],
    ["Europe", "France", "Retail", 2025, 1450],
    ["Europe", "Spain", "Online", 2024, 800],
    ["Americas", "Brazil", "Retail", 2024, 950],
    ["Americas", "Brazil", "Online", 2025, 700],
    ["Americas", "Canada", "Retail", 2025, 1100],
    ["Asia", "Japan", "Online", 2024, 640],
    ["Asia", "Japan", "Retail", 2025, null],
].map(([region, country, channel, year, revenue]) => ({
    region,
    country,
    channel,
    year,
    revenue,
}));

const FIELDS: readonly (FieldConfig & { label: string })[] = [
    { name: "region", label: "Region" },
    { name: "country", label: "Country" },
    { name: "channel", label: "Channel" },
    { name: "year", label: "Year" },
    { name: "revenue", label: "Revenue", areas: ["values"] },
];

const CONFIG: PivotTableDocumentJson = {
    version: 1,
    rows: ["region", "country"],
    cols: ["year"],
    values: [{ id: "revenue", aggregator: "sum", fields: ["revenue"] }],
    collapsed: { rows: [["Europe"]] },
    filters: { channel: { exclude: ["Retail"] } },
};

const frames: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-raised", className: "palette-raised" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "elevation flat", attrs: { "data-elevation": "flat" } },
    { label: "elevation raised", attrs: { "data-elevation": "raised" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
];

export default function PivotTableMatrix() {
    return (
        <div className="grid w-[80rem] max-w-full grid-cols-1 gap-6 lg:grid-cols-2">
            {frames.map(({ label, className, attrs }) => (
                <figure
                    key={label}
                    className="flex min-w-0 flex-col gap-2"
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <PivotTable.Template.Simple
                        records={SALES}
                        fields={FIELDS}
                        defaultConfig={CONFIG}
                        aria-label={label}
                        className={className}
                    />
                </figure>
            ))}
        </div>
    );
}
