import type { ReactNode } from "react";
import { foundation } from "#/components/families/foundation";
import { COLUMN_COUNT, COLUMN_WIDTH, GAP } from "../layout";
import { TaskBoard } from "./board";
import { Dashboard } from "./dashboard";
import { Explorer } from "./explorer";
import { LaunchPlan } from "./launch-plan";
import { MembersFilter } from "./members-filter";
import { Orders } from "./orders";
import { Pipeline } from "./pipeline";
import { RevenuePivot } from "./revenue";
import { TeamWeek } from "./week";
import { Workspace } from "./workspace";

// The band: every special component — the eleven libraries Fragiola UI
// styles — in panels several columns wide, at the top of the canvas where
// they are seen first. Each is interactive and follows the design like
// every card. One file per panel, with its sample data.
//
// The panels sit in rows on the masonry's grid: each row spans its ten
// columns, each panel two to four of them, so a panel's edges line up with
// the cards below. Tree shares its panel with Splitter (a file tree beside
// an editor): ten panels for eleven components.
//
// A panel is the component itself, with no title and no description: the
// card's box (`foundation.panel` on `palette-surface`, its shadow) with the
// component edge to edge inside, clipped to the rounded border. A component
// whose root draws a frame (the data grid's, the splitter's, the flow's,
// the Gantt chart's) gives it up here, so the panel's border is the only
// one. A component that sits in a surface (the query builder, the pivot
// table, the event calendar, the board) takes the panel's inset instead;
// a frame inside it (the pivot's table, the calendar's grid) stays, since
// it sets a part apart from the controls above it.

const span = (columns: number) => COLUMN_WIDTH * columns + GAP * (columns - 1);

type PanelSpec = {
    /** The panel's accessible name: the components it shows. */
    label: string;
    columns: number;
    content: () => ReactNode;
};

/** The band's rows, top to bottom; each row's columns add up to the grid's. */
const ROWS: readonly (readonly PanelSpec[])[] = [
    [
        { label: "Dockable", columns: 3, content: () => <Workspace /> },
        { label: "Data Grid", columns: 2, content: () => <Orders /> },
        { label: "Grid Layout", columns: 3, content: () => <Dashboard /> },
        { label: "Tree · Splitter", columns: 2, content: () => <Explorer /> },
    ],
    [
        { label: "Event Calendar", columns: 4, content: () => <TeamWeek /> },
        { label: "Flow", columns: 3, content: () => <Pipeline /> },
        {
            label: "Query Builder",
            columns: 3,
            content: () => <MembersFilter />,
        },
    ],
    [
        { label: "Gantt", columns: 4, content: () => <LaunchPlan /> },
        { label: "Pivot Table", columns: 4, content: () => <RevenuePivot /> },
        { label: "DnD", columns: 2, content: () => <TaskBoard /> },
    ],
];

for (const row of ROWS) {
    const columns = row.reduce((sum, panel) => sum + panel.columns, 0);
    if (columns !== COLUMN_COUNT)
        throw new Error(`a band row spans ${columns} columns`);
}

function Panel({
    columns,
    label,
    children,
}: {
    columns: number;
    label: string;
    children: ReactNode;
}) {
    return (
        <section
            aria-label={label}
            data-band-panel=""
            style={{ width: span(columns) }}
            className={`palette-surface ${foundation.panel()} h-[30rem] shrink-0 overflow-hidden shadow-sm`}
        >
            {children}
        </section>
    );
}

export function SpecialBand() {
    return (
        <div className="flex flex-col" style={{ gap: GAP }}>
            {ROWS.map((row) => (
                <div
                    key={row.map((panel) => panel.label).join()}
                    className="flex items-start"
                    style={{ gap: GAP }}
                >
                    {row.map((panel) => (
                        <Panel
                            key={panel.label}
                            columns={panel.columns}
                            label={panel.label}
                        >
                            {panel.content()}
                        </Panel>
                    ))}
                </div>
            ))}
        </div>
    );
}
