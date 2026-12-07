<script setup lang="ts">
import { type AnyTypes, useCalendar } from "@fragiola/calendar-vue";
import type { EventSourcesFeature } from "@fragiola/calendar-vue/event-sources";
import { onScopeDispose, shallowRef, watch } from "vue";
import { Spinner } from "#/ui/spinner";

// Loading — the registry's Spinner while a source (`source-id`, else any)
// has a range being fetched; nothing otherwise. "Loading" unless named.
// Every other attribute falls through to the Spinner.
const props = defineProps<{
    /** the source to watch; any source without it */
    sourceId?: string | undefined;
}>();

const { model } = useCalendar<AnyTypes, readonly [EventSourcesFeature]>();
const read = () =>
    model.is(
        "event-source-loading",
        props.sourceId === undefined ? {} : { sourceId: props.sourceId },
    );
const loading = shallowRef(read());
onScopeDispose(
    model.subscribe(() => {
        loading.value = read();
    }),
);
watch(
    () => props.sourceId,
    () => {
        loading.value = read();
    },
);
</script>

<template>
    <Spinner v-if="loading" />
</template>
