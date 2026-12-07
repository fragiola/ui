import { onBeforeUnmount, onMounted, type Ref, ref, shallowRef } from "vue";

// Whether the element is at least `min` pixels wide: the block's own width,
// not the viewport's, so it lays itself out for the box it is mounted in (a
// page, a panel, a docs frame). Measured when it mounts and on every
// resize. Until then (and on the server) it is narrow. Bind the returned
// element ref with `ref="root"` (the name it is destructured to).
export function useWide<E extends HTMLElement>(min: number) {
    const element = shallowRef<E | null>(null);
    const wide: Ref<boolean> = ref(false);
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
    return [element, wide] as const;
}
