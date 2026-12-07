import {
    afterNextRender,
    DestroyRef,
    ElementRef,
    inject,
    type Signal,
    signal,
} from "@angular/core";

// Whether the block's own box is narrower than `breakpoint` pixels: its
// panes then become one view with back navigation. Measured on the box,
// not the viewport, so the block adapts to the column it is mounted in.
// The box is the host of the component that injects it.
export function injectNarrow(breakpoint: number): Signal<boolean> {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const narrow = signal(false);
    let observer: ResizeObserver | undefined;
    afterNextRender(() => {
        const measure = () =>
            narrow.set(host.getBoundingClientRect().width < breakpoint);
        measure();
        observer = new ResizeObserver(measure);
        observer.observe(host);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
    return narrow.asReadonly();
}
