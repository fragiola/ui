<script setup lang="ts">
import type { JsonValue } from "@fragiola/query-builder-vue";
import { computed, type HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import QueryBuilderValueBound from "./query-builder-value-bound.vue";
import type { TextValueProps } from "./text-value";

// TextValue — a typed value (text, a number or a date): one Bound, or two
// (between) with "and" between them.
//
// `class` again here: the part's own, merged with cn().
const props = defineProps<
    TextValueProps & { class?: HTMLAttributes["class"] }
>();

const bounds = computed(() =>
    Array.isArray(props.state.value) ? props.state.value : [],
);
const from = computed(() => bounds.value[0]);
const to = computed(() => bounds.value[1]);
</script>

<template>
    <QueryBuilderValueBound
        v-if="props.state.arity !== 2"
        :state="props.state"
        :control="props.control"
        :name="props.name"
        :value="props.state.value"
        :class="cn(query.value(), props.class)"
        @change="props.set"
    />
    <div v-else :class="cn(query.between(), props.class)">
        <QueryBuilderValueBound
            :state="props.state"
            :control="props.control"
            :name="`${props.name} from`"
            :value="from"
            :class="query.value()"
            @change="(next: JsonValue) => props.set([next, to ?? null])"
        />
        <span :class="query.betweenText()">and</span>
        <QueryBuilderValueBound
            :state="props.state"
            :control="props.control"
            :name="`${props.name} to`"
            :value="to"
            :class="query.value()"
            @change="(next: JsonValue) => props.set([from ?? null, next])"
        />
    </div>
</template>
