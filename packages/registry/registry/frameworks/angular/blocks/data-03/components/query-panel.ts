import { Component, computed, input } from "@angular/core";
import type { QueryDocument } from "@fragiola/query-builder-angular";
import { formatMongoDb } from "@fragiola/query-builder-angular/format/mongodb";
import { formatSql } from "@fragiola/query-builder-angular/format/sql";
import { FIELDS } from "#/blocks/data-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";
import { CLIPBOARD } from "#/ui/clipboard";
import { TABS } from "#/ui/tabs";

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: a unique id per card title. */
let ids = 0;

// A query's text, wrapped, with its copy button at the inline end. The
// host is its box.
@Component({
    selector: "[fuiCode]",
    imports: [CLIPBOARD],
    host: { class: "relative mt-3" },
    template: `
        <pre [class]="pre">{{ text() }}</pre>
        <div fuiClipboardRoot [value]="text()" [announcement]="language() + ' copied'" [class]="corner">
            <button fuiClipboardTrigger [attr.aria-label]="'Copy ' + language()"></button>
        </div>
    `,
})
class Code {
    readonly text = input.required<string>();
    readonly language = input.required<string>();
    protected readonly pre = foundation.panel({
        class: [
            foundation.focusInset(),
            "max-h-64 overflow-auto whitespace-pre-wrap break-all p-3 pe-12 font-mono text-xs",
        ],
    });
    protected readonly corner = "absolute end-2 top-2";
}

// The segment's query as the app's database reads it: a PostgreSQL SELECT
// (the package's `formatSql`, the values inlined and escaped, only the
// configured fields written as identifiers) and a MongoDB filter
// (`formatMongoDb`), one tab each, each with a copy button. Both follow
// every edit; a rule still missing its value is left out of both, as it
// is out of the count. A component that renders the card (`contents`);
// its `class` goes to the card.
@Component({
    selector: "[fuiQueryPanel]",
    imports: [CARD, TABS, Code],
    host: { class: "contents" },
    template: `
        <div fuiCardRoot role="region" [attr.aria-labelledby]="titleId" [class]="card()">
            <div fuiCardHeader [class]="padded">
                <h2 fuiCardTitle [id]="titleId">Query</h2>
                <p fuiCardDescription>Run it on your database, or hand it to a campaign tool.</p>
            </div>
            <div fuiCardContent [class]="padded">
                <div fuiTabsRoot defaultValue="sql">
                    <div fuiTabsList>
                        <button fuiTabsTab value="sql">SQL</button>
                        <button fuiTabsTab value="mongodb">MongoDB</button>
                        <span fuiTabsIndicator></span>
                    </div>
                    <div fuiTabsPanel value="sql">
                        <div fuiCode [text]="texts().sql" language="SQL"></div>
                    </div>
                    <div fuiTabsPanel value="mongodb">
                        <div fuiCode [text]="texts().mongodb" language="MongoDB query"></div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export class QueryPanel {
    readonly query = input.required<QueryDocument>();
    readonly userClass = input<ClassValue>("", { alias: "class" });

    protected readonly titleId = `data-03-query-${++ids}`;
    protected readonly card = computed(() => cn("min-w-0", this.userClass()));
    protected readonly padded = "px-4 @lg:px-6";
    protected readonly texts = computed(() => {
        const query = this.query();
        const where = formatSql(query, {
            fields: FIELDS,
            dialect: "postgres",
            inline: true,
        }).sql;
        return {
            sql: `SELECT *\nFROM customers${where ? `\nWHERE ${where}` : ""};`,
            mongodb: JSON.stringify(formatMongoDb(query).query, null, 2),
        };
    });
}
