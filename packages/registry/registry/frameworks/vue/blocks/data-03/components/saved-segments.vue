<script setup lang="ts">
import { computed } from "vue";
import type { Segment } from "#/blocks/data-03/data";
import { Select } from "#/ui/select";

// The saved segments: choosing one loads its name and its query into the
// builder. A new segment, not saved yet, shows the placeholder.
const props = defineProps<{
    segments: readonly Segment[];
    value: string | null;
}>();

const emit = defineEmits<{ load: [segment: Segment] }>();

const items = computed(() =>
    Object.fromEntries(props.segments.map((segment) => [segment.id, segment.name])),
);

function choose(id: unknown) {
    const segment = props.segments.find((each) => each.id === id);
    if (segment) emit("load", segment);
}
</script>

<template>
    <Select.Root :items="items" :value="props.value" @update:value="choose">
        <Select.Trigger aria-label="Saved segments" class="w-full @xl:w-72">
            <Select.Value placeholder="Saved segments" />
        </Select.Trigger>
        <Select.Content>
            <Select.Item v-for="segment in props.segments" :key="segment.id" :value="segment.id">{{
                segment.name
            }}</Select.Item>
        </Select.Content>
    </Select.Root>
</template>
