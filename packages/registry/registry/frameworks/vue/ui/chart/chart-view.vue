<script setup lang="ts">
import "echarts";
import type { EChartsOption } from "echarts";
import { computed, type HTMLAttributes, ref } from "vue";
import VChart from "vue-echarts";
import { useThemeTokens } from "#/hooks/use-theme-tokens";
import { cn } from "#/lib/cn";
import { mergeTheme } from "./merge-theme";

// Chart — an ECharts wrapper (vue-echarts) that reads the active theme's
// tokens from its own element and applies them to the option's axes, series
// and tooltip; nothing else of ECharts' API is wrapped. Because the read is
// scoped, a palette class on the chart (`class="palette-blue"`) re-derives
// the series colours for this chart alone. The whole ECharts bundle is
// registered (`import "echarts"`), as echarts-for-react does in React.
//
// Sizing: the wrapper is `w-full` only; the consumer gives it a height
// (`class="h-72"`), and `autoresize` follows it, as echarts-for-react does.
const props = defineProps<{
    option: EChartsOption;
    /** X-axis categories for the convenience shorthand. */
    categories?: string[];
    class?: HTMLAttributes["class"];
}>();

const scope = ref<HTMLElement | null>(null);
const tokens = useThemeTokens(scope);
const merged = computed(() =>
    tokens.value
        ? mergeTheme(props.option, tokens.value, {
              categories: props.categories,
          })
        : null,
);
</script>

<template>
    <div ref="scope" data-slot="chart" :class="cn('w-full', props.class)">
        <!-- Tokens live on the DOM: nothing to draw until they are read (an
             empty colour draws a blank plot). -->
        <VChart
            v-if="merged"
            :option="merged"
            :init-options="{ renderer: 'svg' }"
            :update-options="{ notMerge: true, lazyUpdate: true }"
            autoresize
            style="height: 100%; width: 100%"
        />
    </div>
</template>
