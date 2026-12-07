import { onBeforeUnmount, onMounted, type Ref, ref } from "vue";

// Whether the element is at least `min` pixels wide: the block's own width,
// not the viewport's, so it lays itself out for the box it is mounted in (a
// page, a panel, a docs frame). Measured once mounted, before the first
// paint, and on every resize. Until then (and on the server) it is narrow.
export function useWide(
    element: Readonly<Ref<HTMLElement | null>>,
    min: number,
): Ref<boolean> {
    const wide = ref(false);
    let observer: ResizeObserver | undefined;
    onMounted(() => {
        const box = element.value;
        if (!box) return;
        const measure = () => {
            wide.value = box.getBoundingClientRect().width >= min;
        };
        measure();
        observer = new ResizeObserver(measure);
        observer.observe(box);
    });
    onBeforeUnmount(() => observer?.disconnect());
    return wide;
}
