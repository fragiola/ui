"use client";

import { useLayoutEffect, useRef, useState } from "react";

// Whether the block's own box is narrower than `breakpoint` pixels: its
// panes then become one view with back navigation. Measured on the box,
// not the viewport, so the block adapts to the column it is mounted in.
export function useNarrow<T extends HTMLElement>(breakpoint: number) {
    const ref = useRef<T>(null);
    const [narrow, setNarrow] = useState(false);
    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;
        const measure = () =>
            setNarrow(element.getBoundingClientRect().width < breakpoint);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, [breakpoint]);
    return [ref, narrow] as const;
}
