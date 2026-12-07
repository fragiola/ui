<script setup lang="ts">
import type { AnyFeature, AreaName, FieldConfig } from "@fragiola/pivot-table-vue";
import { dragAndDrop } from "@fragiola/pivot-table-vue/drag-and-drop";
import { useId } from "vue";
import FieldFilter from "../controls/pivot-table-field-filter.vue";
import ValueMenu from "../controls/pivot-table-value-menu.vue";
import { AREA_LABELS, type FieldLabels, fieldLabel, TABLE_LABEL } from "../labels";
import AreaEmpty from "../pivot-table-area-empty.vue";
import AreaLabel from "../pivot-table-area-label.vue";
import Area from "../pivot-table-area.vue";
import Areas from "../pivot-table-areas.vue";
import Body from "../pivot-table-body.vue";
import DragPreview from "../pivot-table-drag-preview.vue";
import DropIndicator from "../pivot-table-drop-indicator.vue";
import Field from "../pivot-table-field.vue";
import FieldLabel from "../pivot-table-field-label.vue";
import Frame from "../pivot-table-frame.vue";
import Head from "../pivot-table-head.vue";
import Root from "../pivot-table-root.vue";
import Table from "../pivot-table-table.vue";
import Value from "../pivot-table-value.vue";
import Zone from "../pivot-table-zone.vue";
import { Cols, Rows } from "../parts";
import SimpleRow from "./pivot-table-simple-row.vue";

// PivotTable.Template.Simple — a whole pivot table in one line, from its
// records and fields:
//
//   const FIELDS = [
//       { name: "region", label: "Region" },
//       { name: "year", label: "Year" },
//       { name: "revenue", label: "Revenue", areas: ["values"] },
//   ];
//   <PivotTable.Template.Simple
//       :records="sales"
//       :fields="FIELDS"
//       :default-config="{ version: 1, rows: ['region'], cols: ['year'],
//           values: [{ id: 'revenue', aggregator: 'sum', fields: ['revenue'] }] }"
//       aria-label="Revenue by region and year"
//   />
//
// The field list — the four areas (Fields, Rows, Columns, Values), each a
// labelled zone of chips: a field with its filter, a value with its menu,
// "None" in an empty one, a drop indicator in each — over the table in its
// frame: the corner, the column and row headers (a group's with its
// collapse toggle, a compact row header indented by its depth) and the
// value cells, formatted by their aggregator's kind. With dragAndDrop() in
// `features` (the default when none are given) the fields drag between the
// areas, with the field's chip following the pointer. It is assembled from
// the `PivotTable.*` parts and nothing else: a pivot that outgrows it
// (other words, a toolbar, the areas framing the table) copies this file
// and edits the parts. Other templates are examples to copy, never
// registry code.
//
// The model: the Root makes it from `records`, `fields` and
// `default-config` (or `v-model:config`), with `features` and
// `aggregators`, read once at mount — or a `model` of the app's own is
// forwarded. Every change of the document emits `update:config` with it,
// for storage or a server (React's onConfigChange).
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density, layout.
// 3. One class, going to the main piece (Root): the palette channel. It
//    falls through to the Root, which merges it.
//
// Ceiling of 7 props; it uses 6: records, fields, default-config,
// update:config, aria-label (the table's name, TABLE_LABEL unless given)
// and class. Root's own props — config, model, features, aggregators,
// @announce, pivot-table-ref, id, … — are behaviour, falling through to
// it, not template configuration.
//
// Names: each area by its label; a field's filter "Filter <field>"; a
// group's toggle "Collapse <key>" / "Expand <key>"; a total "Total", a
// subtotal line "<key> total", the missing key "(blank)". The words are the
// layer's English defaults (../labels.ts).
//
// The rows are components of their own (./pivot-table-simple-row.vue, its
// cells and headers), so each slot reads only its scope: the package calls
// it again only for the line that changed.
const props = defineProps<{
    /**
     * The fields: the model's (their datatype, the areas they may take) and
     * their labels (`label`, else the name).
     */
    fields?: readonly (FieldConfig & { readonly label?: string })[] | undefined;
    /** The Root's features (default: dragAndDrop()). */
    features?: readonly AnyFeature[] | undefined;
    /** The table's name (default: TABLE_LABEL, ../labels.ts). */
    "aria-label"?: string | undefined;
}>();

const DEFAULT_FEATURES = [dragAndDrop()];

const AREAS: readonly AreaName[] = ["unused", "rows", "cols", "values"];

const id = useId();
const labels = (): FieldLabels => (props.fields ?? []) as FieldLabels;
</script>

<template>
    <Root :fields="props.fields" :features="props.features ?? DEFAULT_FEATURES">
        <Areas>
            <Zone v-for="area in AREAS" :key="area">
                <AreaLabel :id="`${id}-${area}`">{{ AREA_LABELS[area] }}</AreaLabel>
                <Area :area="area" :aria-labelledby="`${id}-${area}`">
                    <template #render="{ props: element, state, children }">
                        <!-- an area: its chips, "None" while it has none, and the line where a drag would drop -->
                        <div v-bind="element">
                            <component :is="children" />
                            <AreaEmpty v-if="state.empty">None</AreaEmpty>
                            <DropIndicator />
                        </div>
                    </template>
                    <template #default="{ item }">
                        <Value v-if="area === 'values'" :value-id="item">
                            <ValueMenu :value-id="item" :fields="labels()" />
                        </Value>
                        <Field v-else :field="item">
                            <FieldLabel>{{ fieldLabel(labels(), item) }}</FieldLabel>
                            <FieldFilter :field="item" :label="fieldLabel(labels(), item)" />
                        </Field>
                    </template>
                </Area>
            </Zone>
        </Areas>
        <Frame>
            <Table :aria-label="props['aria-label'] ?? TABLE_LABEL">
                <Head>
                    <Cols v-slot="{ rowIndex }"><SimpleRow :row-index="rowIndex" :fields="labels()" /></Cols>
                </Head>
                <Body>
                    <Rows v-slot="{ row }"><SimpleRow :row-index="row.rowIndex" :fields="labels()" /></Rows>
                </Body>
            </Table>
        </Frame>
        <DragPreview>
            <template #render="{ props: element, state }">
                <!-- what follows the pointer: the field's label, in its chip -->
                <div v-bind="element">
                    <FieldLabel>{{ fieldLabel(labels(), state.field) }}</FieldLabel>
                </div>
            </template>
        </DragPreview>
    </Root>
</template>
