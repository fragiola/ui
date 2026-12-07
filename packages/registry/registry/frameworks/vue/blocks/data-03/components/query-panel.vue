<script setup lang="ts">
import type { QueryDocument } from "@fragiola/query-builder-vue";
import { formatMongoDb } from "@fragiola/query-builder-vue/format/mongodb";
import { formatSql } from "@fragiola/query-builder-vue/format/sql";
import { computed, type HTMLAttributes, useId } from "vue";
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
const props = defineProps<{
    query: QueryDocument;
    class?: HTMLAttributes["class"];
}>();

const titleId = useId();
const texts = computed(() => {
    const where = formatSql(props.query, {
        fields: FIELDS,
        dialect: "postgres",
        inline: true,
    }).sql;
    return {
        sql: `SELECT *\nFROM customers${where ? `\nWHERE ${where}` : ""};`,
        mongodb: JSON.stringify(formatMongoDb(props.query).query, null, 2),
    };
});

// A query's text, wrapped, with its copy button at the inline end: one per
// tab.
const CODES = [
    { value: "sql", language: "SQL" },
    { value: "mongodb", language: "MongoDB query" },
] as const;

const codeClass = foundation.panel({
    class: [
        foundation.focusInset(),
        "max-h-64 overflow-auto whitespace-pre-wrap break-all p-3 pe-12 font-mono text-xs",
    ],
});
</script>

<template>
    <Card.Root role="region" :aria-labelledby="titleId" :class="cn('min-w-0', props.class)">
        <Card.Header class="px-4 @lg:px-6">
            <Card.Title :id="titleId" as="h2">Query</Card.Title>
            <Card.Description>Run it on your database, or hand it to a campaign tool.</Card.Description>
        </Card.Header>
        <Card.Content class="px-4 @lg:px-6">
            <Tabs.Root default-value="sql">
                <Tabs.List>
                    <Tabs.Tab value="sql">SQL</Tabs.Tab>
                    <Tabs.Tab value="mongodb">MongoDB</Tabs.Tab>
                    <Tabs.Indicator />
                </Tabs.List>
                <Tabs.Panel v-for="code in CODES" :key="code.value" :value="code.value">
                    <div class="relative mt-3">
                        <pre :class="codeClass">{{ texts[code.value] }}</pre>
                        <Clipboard.Root
                            :value="texts[code.value]"
                            :announcement="`${code.language} copied`"
                            class="absolute end-2 top-2"
                        >
                            <Clipboard.Trigger :aria-label="`Copy ${code.language}`" />
                        </Clipboard.Root>
                    </div>
                </Tabs.Panel>
            </Tabs.Root>
        </Card.Content>
    </Card.Root>
</template>
