"use client";

import type { QueryDocument } from "@fragiola/query-builder-react";
import { formatMongoDb } from "@fragiola/query-builder-react/format/mongodb";
import { formatSql } from "@fragiola/query-builder-react/format/sql";
import { useId, useMemo } from "react";
import { FIELDS } from "#/blocks/data-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Clipboard } from "#/ui/clipboard";
import { Tabs } from "#/ui/tabs";

// The segment's query as the app's database reads it: a PostgreSQL SELECT
// (the package's `formatSql`, the values inlined and escaped, only the
// configured fields written as identifiers) and a MongoDB filter
// (`formatMongoDb`), one tab each, each with a copy button. Both follow
// every edit; a rule still missing its value is left out of both, as it
// is out of the count.
export function QueryPanel({
    query,
    className,
}: {
    query: QueryDocument;
    className?: string;
}) {
    const titleId = useId();
    const texts = useMemo(() => {
        const where = formatSql(query, {
            fields: FIELDS,
            dialect: "postgres",
            inline: true,
        }).sql;
        return {
            sql: `SELECT *\nFROM customers${where ? `\nWHERE ${where}` : ""};`,
            mongodb: JSON.stringify(formatMongoDb(query).query, null, 2),
        };
    }, [query]);
    return (
        <Card.Root
            role="region"
            aria-labelledby={titleId}
            className={cn("min-w-0", className)}
        >
            <Card.Header className="px-4 @lg:px-6">
                <Card.Title id={titleId} as="h2">
                    Query
                </Card.Title>
                <Card.Description>
                    Run it on your database, or hand it to a campaign tool.
                </Card.Description>
            </Card.Header>
            <Card.Content className="px-4 @lg:px-6">
                <Tabs.Root defaultValue="sql">
                    <Tabs.List>
                        <Tabs.Tab value="sql">SQL</Tabs.Tab>
                        <Tabs.Tab value="mongodb">MongoDB</Tabs.Tab>
                        <Tabs.Indicator />
                    </Tabs.List>
                    <Tabs.Panel value="sql">
                        <Code text={texts.sql} language="SQL" />
                    </Tabs.Panel>
                    <Tabs.Panel value="mongodb">
                        <Code text={texts.mongodb} language="MongoDB query" />
                    </Tabs.Panel>
                </Tabs.Root>
            </Card.Content>
        </Card.Root>
    );
}

// A query's text, wrapped, with its copy button at the inline end.
function Code({ text, language }: { text: string; language: string }) {
    return (
        <div className="relative mt-3">
            <pre
                className={foundation.panel({
                    class: [
                        foundation.focusInset(),
                        "max-h-64 overflow-auto whitespace-pre-wrap break-all p-3 pe-12 font-mono text-xs",
                    ],
                })}
            >
                {text}
            </pre>
            <Clipboard.Root
                value={text}
                announcement={`${language} copied`}
                className="absolute end-2 top-2"
            >
                <Clipboard.Trigger aria-label={`Copy ${language}`} />
            </Clipboard.Root>
        </div>
    );
}
