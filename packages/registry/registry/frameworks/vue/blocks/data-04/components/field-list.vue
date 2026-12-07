<script setup lang="ts">
import type { AreaName } from "@fragiola/pivot-table-vue";
import { type HTMLAttributes, useId, useTemplateRef } from "vue";
import { FIELDS, fieldLabel } from "#/blocks/data-04/data";
import { cn } from "#/lib/cn";
import { PivotTable } from "#/ui/pivot-table";

const AREAS: { area: AreaName; label: string }[] = [
    { area: "unused", label: "Fields" },
    { area: "rows", label: "Rows" },
    { area: "cols", label: "Columns" },
    { area: "values", label: "Values" },
];

// The pivot's field list, beside the report: the fields not in use, the
// rows, the columns and the values, each a labelled area of chips — a
// field with its filter, a value with its aggregator menu. Drag a field to
// another area, or press Space on it, the arrows, then Enter. It is its
// own `pivot` container, so its areas stack in a narrow column and sit two
// by two, then four abreast, when it spans the block. Its heading is
// exposed (`heading()`), as React's ref.
//
// The slots read only their scope: the package calls each again only for
// an item that changed.
const props = defineProps<{
    id?: string;
    class?: HTMLAttributes["class"];
}>();

const prefix = useId();
const titleId = `${prefix}-title`;
const title = useTemplateRef<HTMLHeadingElement>("title");

defineExpose({ heading: () => title.value });
</script>

<template>
    <aside :id="props.id" :aria-labelledby="titleId" :class="cn('@container/pivot flex min-w-0 flex-col gap-3', props.class)">
        <div class="flex flex-col gap-1">
            <h2 :id="titleId" ref="title" tabindex="-1" class="font-semibold outline-none">Report fields</h2>
            <p class="text-xs text-palette-accent/85">Drag a field between the areas, or press Space on it, then the arrows and Enter.</p>
        </div>
        <PivotTable.Areas>
            <PivotTable.Zone v-for="{ area, label } in AREAS" :key="area">
                <PivotTable.AreaLabel :id="`${prefix}-${area}`">{{ label }}</PivotTable.AreaLabel>
                <PivotTable.Area :area="area" :aria-labelledby="`${prefix}-${area}`">
                    <template #render="{ props: element, state, children }">
                        <!-- an area: its chips, "None" while it has none, and the line where a drag would drop -->
                        <div v-bind="element">
                            <component :is="children" />
                            <PivotTable.AreaEmpty v-if="state.empty">None</PivotTable.AreaEmpty>
                            <PivotTable.DropIndicator />
                        </div>
                    </template>
                    <template #default="{ item }">
                        <!-- a value's chip: its menu, named by its label ("Sum of Revenue") -->
                        <PivotTable.Value v-if="area === 'values'" :value-id="item">
                            <PivotTable.ValueMenu :value-id="item" :fields="FIELDS" />
                        </PivotTable.Value>
                        <!-- a field's chip: its label and its filter -->
                        <PivotTable.Field v-else :field="item">
                            <PivotTable.FieldLabel>{{ fieldLabel(item) }}</PivotTable.FieldLabel>
                            <PivotTable.FieldFilter :field="item" :label="fieldLabel(item)" />
                        </PivotTable.Field>
                    </template>
                </PivotTable.Area>
            </PivotTable.Zone>
        </PivotTable.Areas>
    </aside>
</template>
