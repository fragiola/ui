"use client";

import { useLayoutEffect, useRef, useState } from "react";

// Whether the element is at least `min` pixels wide: the block's own width,
// not the viewport's, so it lays itself out for the box it is mounted in (a
// page, a panel, a docs frame). Measured before the first paint and on
// every resize. Until then (and on the server) it is narrow.
export function useWide<E extends HTMLElement>(min: number) {
    const ref = useRef<E>(null);
    const [wide, setWide] = useState(false);
    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;
        const measure = () =>
            setWide(element.getBoundingClientRect().width >= min);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, [min]);
    return [ref, wide] as const;
}
