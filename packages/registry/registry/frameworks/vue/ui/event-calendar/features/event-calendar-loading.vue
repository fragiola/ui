<script setup lang="ts">
import { type AnyTypes, useCalendar } from "@fragiola/calendar-vue";
import type { EventSourcesFeature } from "@fragiola/calendar-vue/event-sources";
import { onBeforeUnmount, onMounted, shallowRef, watch } from "vue";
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
// Nothing until mounted, then the model's answer and every change of it:
// on a server render nothing subscribes, as React's store reads no server
// state.
const loading = shallowRef(false);
let unsubscribe: (() => void) | undefined;
onMounted(() => {
    loading.value = read();
    unsubscribe = model.subscribe(() => {
        loading.value = read();
    });
});
onBeforeUnmount(() => unsubscribe?.());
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
