import { onBeforeUnmount, onMounted, type Ref, ref } from "vue";

// Whether the block's own box is narrower than `breakpoint` pixels: its
// panes then become one view with back navigation. Measured on the box,
// not the viewport, so the block adapts to the column it is mounted in.
export function useNarrow(
    element: Readonly<Ref<HTMLElement | null>>,
    breakpoint: number,
): Ref<boolean> {
    const narrow = ref(false);
    let observer: ResizeObserver | undefined;
    onMounted(() => {
        const box = element.value;
        if (!box) return;
        const measure = () => {
            narrow.value = box.getBoundingClientRect().width < breakpoint;
        };
        measure();
        observer = new ResizeObserver(measure);
        observer.observe(box);
    });
    onBeforeUnmount(() => observer?.disconnect());
    return narrow;
}
