<script lang="ts">
import { type FunctionalComponent, h } from "vue";

// The page buttons: a `<button type="button">` (React's `render={<button
// type="button" disabled={…} />}`), disabled by `off` — Clickable.Link takes
// `disabled` for its look, never onto the element.
const PageButton: FunctionalComponent<{ off?: boolean | undefined }> = (
    props,
    { slots },
) => h("button", { type: "button", disabled: props.off }, slots.default?.());
PageButton.props = ["off"];
</script>

<script setup lang="ts" generic="TRow">
import {
    type DataGridFeature,
    type DataGridModel,
    type DataGridRef,
    useDataGrid,
} from "@fragiola/data-grid-vue";
import type { PaginationTypes } from "@fragiola/data-grid-vue/pagination";
import {
    computed,
    type HTMLAttributes,
    type Ref,
    shallowRef,
    type VNodeChild,
    watch,
} from "vue";
import { sheet } from "#/families/sheet";
import { cn } from "#/lib/cn";
import { Pagination as PaginationParts } from "#/ui/pagination";
import { Select } from "#/ui/select";
import { installed } from "./installed";

// The grid's pages (pagination()): the registry's Pagination — Previous,
// the pages (the first, the last, the current one and its neighbours) and
// Next, as buttons — wired to the model's page (`page-info`, `page.set`),
// with "Page 2 of 40" before them and, given `pageSizes`, the registry's
// Select of the page size (`page-size.set`). The rows of the page are the
// app's: rows in memory (`useLocalRows`) or a server's. Put it below the
// Root, with the Root's `gridRef`. Nothing without pagination() installed.
const props = defineProps<{
    /**
     * The grid it pages, from outside its Root (`useDataGridRef()`, the
     * same ref given to the Root). Inside the Root, leave it out.
     */
    gridRef?: DataGridRef<TRow> | undefined;
    /** Page sizes to choose from: a select of them unless left out. */
    pageSizes?: readonly number[] | undefined;
    class?: HTMLAttributes["class"];
}>();

type PagedModel = DataGridModel<
    unknown,
    VNodeChild,
    readonly [DataGridFeature<PaginationTypes>]
>;

const grid: Readonly<Ref<{ model: unknown } | null>> = props.gridRef
    ? useDataGrid(props.gridRef)
    : shallowRef(useDataGrid<TRow>());
const model = computed(() => grid.value?.model as PagedModel | undefined);

// every command makes a new state: the pages follow it
const version = shallowRef(0);
watch(
    model,
    (current, _previous, onCleanup) => {
        if (current) onCleanup(current.subscribe(() => version.value++));
    },
    { immediate: true },
);

const page = computed(() => {
    void version.value;
    const current = model.value;
    if (!current || !installed(current, "pagination")) return null;
    const { pageIndex, pageSize, pageCount } = current.get("page-info");
    return {
        pageIndex,
        pageSize,
        pageCount,
        first: pageIndex <= 0,
        last: pageIndex >= pageCount - 1,
        pages: pagesAround(pageIndex, pageCount),
    };
});

// The pages to show: the first, the last, the current one and its
// neighbours; a gap between them is an ellipsis (`null`).
function pagesAround(current: number, count: number): (number | null)[] {
    const shown = new Set([0, count - 1, current - 1, current, current + 1]);
    const pages: (number | null)[] = [];
    for (let page = 0; page < count; page++) {
        if (shown.has(page)) pages.push(page);
        else if (pages.at(-1) !== null) pages.push(null);
    }
    return pages;
}

const go = (pageIndex: number) =>
    model.value?.run("page.set", { pageIndex });

function resize(size: string | null) {
    model.value?.run("page-size.set", { pageSize: Number(size) });
}
</script>

<template>
    <PaginationParts.Root
        v-if="page"
        data-slot="data-grid-pagination"
        :class="cn(sheet.pagination(), props.class)"
    >
        <span :class="sheet.paginationStatus()" aria-live="polite">Page {{ Math.min(page.pageIndex + 1, page.pageCount) }} of {{ page.pageCount }}</span>
        <PaginationParts.Content>
            <PaginationParts.Item>
                <PaginationParts.Previous
                    :as="PageButton"
                    :off="page.first"
                    :disabled="page.first"
                    @click="go(page.pageIndex - 1)"
                />
            </PaginationParts.Item>
            <template v-for="(entry, index) in page.pages" :key="entry === null ? `gap-${index}` : entry">
                <!-- a gap has no page: its place names it -->
                <PaginationParts.Item v-if="entry === null">
                    <PaginationParts.Ellipsis />
                </PaginationParts.Item>
                <PaginationParts.Item v-else>
                    <PaginationParts.Link
                        :as="PageButton"
                        :active="entry === page.pageIndex"
                        :aria-label="`Page ${entry + 1}`"
                        @click="go(entry)"
                    >{{ entry + 1 }}</PaginationParts.Link>
                </PaginationParts.Item>
            </template>
            <PaginationParts.Item>
                <PaginationParts.Next
                    :as="PageButton"
                    :off="page.last"
                    :disabled="page.last"
                    @click="go(page.pageIndex + 1)"
                />
            </PaginationParts.Item>
        </PaginationParts.Content>
        <Select.Root
            v-if="props.pageSizes && props.pageSizes.length > 0"
            :items="props.pageSizes.map((size) => ({ value: String(size), label: String(size) }))"
            :value="String(page.pageSize ?? '')"
            @update:value="resize"
        >
            <Select.Trigger aria-label="Rows per page" :class="sheet.pageSize()">
                <Select.Value />
            </Select.Trigger>
            <Select.Content>
                <Select.Item v-for="size in props.pageSizes" :key="size" :value="String(size)">{{ size }}</Select.Item>
            </Select.Content>
        </Select.Root>
    </PaginationParts.Root>
</template>
