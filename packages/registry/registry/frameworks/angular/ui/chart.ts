import { Component, computed, ElementRef, inject, input } from "@angular/core";
import type { EChartsOption } from "echarts";
import * as echarts from "echarts";
import { NgxEchartsDirective, provideEchartsCore } from "ngx-echarts";
import { injectThemeTokens } from "#/hooks/use-theme-tokens";
import { cn } from "#/lib/cn";
import { mergeTheme } from "./chart-merge-theme";

// Chart — an ECharts wrapper that resolves the active theme's tokens and
// applies them to the chart's axes, series and tooltip, in Angular (React's:
// ui/chart.tsx, which says why the chart tokens are their own axis beside
// the palette contract). A component on the consumer's element, over
// ngx-echarts with the whole ECharts bundle (as echarts-for-react in React),
// the SVG renderer and autoresize:
//
//   <div fuiChart class="palette-blue h-72" [option]="option" [categories]="week"></div>
//
// 1. It reads the theme tokens from its own element (injectThemeTokens,
//    re-read on theme change), so a palette class on it re-derives the
//    series colours for this chart alone.
// 2. It merges them into the option's axis, series and tooltip colours
//    (mergeTheme, ui/chart-merge-theme.ts).
// 3. It renders ECharts with the merged option, replaced on each change
//    (ngx-echarts sets it with `notMerge`).
//
// Sizing: the wrapper is `w-full` only; the consumer gives it a height
// (`class="h-72"`).

export { mergeTheme };

export type ChartProps = {
    option: EChartsOption;
    class?: string;
    /** X-axis categories for the convenience shorthand. */
    categories?: string[];
};

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiChart]",
    imports: [NgxEchartsDirective],
    providers: [provideEchartsCore({ echarts })],
    host: { "data-slot": "chart", "[class]": "classes()" },
    // Tokens live on the DOM: nothing to draw until they are read (an empty
    // colour draws a blank plot).
    template: `
        @if (merged(); as option) {
            <div echarts [options]="option" [initOpts]="init" [autoResize]="true" style="height: 100%; width: 100%"></div>
        }
    `,
})
export class Chart {
    readonly option = input.required<EChartsOption>();
    /** X-axis categories for the convenience shorthand. */
    readonly categories = input<string[]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });

    protected readonly init = { renderer: "svg" as const };
    readonly #tokens = injectThemeTokens(
        inject<ElementRef<HTMLElement>>(ElementRef),
    );
    protected readonly merged = computed(() => {
        const tokens = this.#tokens();
        return tokens
            ? mergeTheme(this.option(), tokens, {
                  categories: this.categories(),
              })
            : null;
    });
    protected readonly classes = computed(() => cn("w-full", this.userClass()));
}
