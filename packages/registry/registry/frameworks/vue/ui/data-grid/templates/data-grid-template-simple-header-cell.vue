<script lang="ts">
import type { FunctionalComponent, VNodeChild } from "vue";

// A header cell's content as the package gives it (`headerCellContent`):
// text, or the column's own nodes.
const Content: FunctionalComponent<{ node: VNodeChild }> = (props) =>
    props.node;
Content.props = ["node"];
</script>

<script setup lang="ts" generic="TRow">
import { type HeaderCellInfo, headerCellContent } from "@fragiola/data-grid-vue";
import { useId } from "vue";
import ColumnResizer from "../features/data-grid-column-resizer.vue";
import HeaderFilter from "../features/data-grid-header-filter.vue";
import SortIndicator from "../features/data-grid-sort-indicator.vue";
import HeaderCell from "../data-grid-header-cell.vue";
import HeaderLabel from "../data-grid-header-label.vue";
import HeaderTitle from "../data-grid-header-title.vue";

// Template.Simple's header cell (React's SimpleHeaderCell): its name and
// sort indicator, its filter, its resizer. With a filter, the cell is named
// by its title alone: a header's name would otherwise take the filter's
// text in.
const props = defineProps<{
    cell: HeaderCellInfo<TRow>;
    filtering: boolean;
}>();

const title = useId();
</script>

<template>
    <HeaderCell :cell="props.cell" :aria-labelledby="props.filtering ? title : undefined">
        <HeaderLabel>
            <HeaderTitle :id="title"><Content :node="headerCellContent(props.cell)" /></HeaderTitle>
            <SortIndicator :cell="props.cell" />
        </HeaderLabel>
        <HeaderFilter v-if="props.filtering" :cell="props.cell" />
        <ColumnResizer :cell="props.cell" />
    </HeaderCell>
</template>
