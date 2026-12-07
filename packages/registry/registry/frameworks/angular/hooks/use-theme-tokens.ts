import {
    afterNextRender,
    DestroyRef,
    type ElementRef,
    inject,
    type Signal,
    signal,
} from "@angular/core";
import { getToken } from "#/lib/get-token";

// injectThemeTokens, in Angular (React's: hooks/use-theme-tokens.ts, React's
// useThemeTokens, which says why the read is scoped to the chart's element
// and why every colour goes through a probe and a canvas): reads the chart
// and palette tokens that apply to an element and returns them as plain hex
// strings, a signal re-read when documentElement's data-theme changes (a
// MutationObserver, disconnected when the injector is destroyed). Call it in
// an injection context (a field initialiser, a constructor).

export type ThemeTokens = {
    categorical: string[];
    ramp: string[];
    palette: {
        base: string;
        soft: string;
        line: string;
        contrast: string;
        accent: string;
        ring: string;
    };
};

const CATEGORICAL_KEYS = Array.from(
    { length: 8 },
    (_, i) => `--chart-${i + 1}`,
);
const RAMP_KEYS = Array.from({ length: 5 }, (_, i) => `--chart-ramp-${i + 1}`);

/**
 * `null` until the first render: the tokens live on the DOM, so there is
 * nothing to read on the server or before the scope element is in the page.
 * Without a scope it reads document.body.
 */
export function injectThemeTokens(
    scope?: ElementRef<HTMLElement> | HTMLElement,
): Signal<ThemeTokens | null> {
    const tokens = signal<ThemeTokens | null>(null);
    let observer: MutationObserver | undefined;

    afterNextRender(() => {
        const element =
            scope === undefined
                ? document.body
                : scope instanceof HTMLElement
                  ? scope
                  : scope.nativeElement;
        const read = () => tokens.set(readTokens(element));
        read();
        observer = new MutationObserver(read);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-theme"],
        });
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());

    return tokens.asReadonly();
}

function readTokens(scope: HTMLElement): ThemeTokens {
    // The probe inherits the scope's custom properties; `display: none`
    // keeps it out of layout while computed styles still resolve.
    const probe = document.createElement("span");
    probe.style.display = "none";
    scope.appendChild(probe);

    const resolve = (token: string): string => {
        // A token that is not declared in this scope stays "" rather than
        // falling through to the probe's inherited text colour.
        if (!getToken(token, { from: scope, fallbackReturn: "" })) return "";
        probe.style.color = `var(${token})`;
        return toHex(getComputedStyle(probe).color);
    };

    try {
        return {
            categorical: CATEGORICAL_KEYS.map(resolve).filter(Boolean),
            ramp: RAMP_KEYS.map(resolve).filter(Boolean),
            palette: {
                base: resolve("--palette-base"),
                soft: resolve("--palette-soft"),
                line: resolve("--palette-line"),
                contrast: resolve("--palette-contrast"),
                accent: resolve("--palette-accent"),
                ring: resolve("--palette-ring"),
            },
        };
    } finally {
        probe.remove();
    }
}

// Canvas normalises any CSS colour it can parse: paint one pixel and read
// it back as RGB, then format as `#rrggbb`. Reading the pixel, not the
// `fillStyle` getter, is the point — modern Chrome serialises fillStyle in
// the syntax it was given (`oklch(…)`, `lab(…)`), which zrender cannot
// parse; on hover its `liftColor` then returns undefined and the series
// vanishes. Falls back to the input when canvas is unavailable (jsdom).
let context: CanvasRenderingContext2D | null | undefined;

function toHex(color: string): string {
    if (context === undefined) {
        const canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        context = canvas.getContext("2d", { willReadFrequently: true });
    }
    if (!context) return color;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const pixel = context.getImageData(0, 0, 1, 1).data;
    // Alpha 0 means the colour did not parse (nothing was painted).
    if (pixel[3] === 0) return color;
    const hex = (index: number) =>
        (pixel[index] ?? 0).toString(16).padStart(2, "0");
    return `#${hex(0)}${hex(1)}${hex(2)}`;
}
