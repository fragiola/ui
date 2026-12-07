import {
    afterNextRender,
    DestroyRef,
    ElementRef,
    inject,
    type Signal,
    signal,
} from "@angular/core";

// Whether the element is at least `min` pixels wide: the block's own width,
// not the viewport's, so it lays itself out for the box it is mounted in (a
// page, a panel, a docs frame). Measured after the first render and on
// every resize. Until then (and on the server) it is narrow. The element is
// the host of the component that injects it.
export function injectWide(min: number): Signal<boolean> {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const wide = signal(false);
    let observer: ResizeObserver | undefined;
    afterNextRender(() => {
        const measure = () =>
            wide.set(host.getBoundingClientRect().width >= min);
        measure();
        observer = new ResizeObserver(measure);
        observer.observe(host);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
    return wide.asReadonly();
}
