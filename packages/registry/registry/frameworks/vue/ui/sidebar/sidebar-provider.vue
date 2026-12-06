<script lang="ts">
import { type ComputedRef, type InjectionKey, inject, type Ref } from "vue";

// The width, the shortcut and the mobile threshold (React's ui/sidebar.tsx
// says why the layout is relative to the Provider and why there is no
// persistence). Below the threshold the wrapper's inline size makes the
// sidebar a Drawer. It must equal Tailwind's `--container-2xl`, the
// `@2xl/sidebar:` the parts use: tests/sidebar.test.ts holds it.
const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const SIDEBAR_MOBILE_THRESHOLD_REM = 42;

export type SidebarContext = {
    state: ComputedRef<"expanded" | "collapsed">;
    open: ComputedRef<boolean>;
    setOpen: (open: boolean) => void;
    openMobile: Ref<boolean>;
    setOpenMobile: (open: boolean) => void;
    isMobile: Ref<boolean>;
    toggleSidebar: () => void;
};

export const SidebarKey: InjectionKey<SidebarContext> = Symbol("Sidebar");

// What the Root was given, for the parts inside it: only an icon-mode Root
// turns labels into tooltips.
export const SidebarRootKey: InjectionKey<{
    collapsible: ComputedRef<"offcanvas" | "icon" | "none">;
}> = Symbol("SidebarRoot");

/** The sidebar's state and actions, inside a Sidebar.Provider. */
export function useSidebar(): SidebarContext {
    const context = inject(SidebarKey, null);
    if (!context) {
        throw new Error("useSidebar must be used within a Sidebar.Provider.");
    }
    return context;
}
</script>

<script setup lang="ts">
import {
    computed,
    type HTMLAttributes,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    shallowRef,
} from "vue";
import { cn } from "#/lib/cn";
import { Tooltip } from "#/ui/tooltip";

// Provider — the state (`v-model:open`, or `default-open` uncontrolled), the
// keyboard shortcut and the wrapper: the size container the whole layout
// reads. The wrapper declares `palette-raised` and paints nothing, except in
// the `inset` variant, where it is the raised floor the Inset card sits on.
const props = withDefaults(
    defineProps<{
        defaultOpen?: boolean;
        open?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { defaultOpen: true, open: undefined },
);
const emit = defineEmits<{
    "update:open": [open: boolean];
    openChange: [open: boolean];
}>();

const wrapper = shallowRef<HTMLDivElement | null>(null);
const isMobile = ref(false);
const openMobile = ref(false);

// Internal state, overridden by `open` when controlled. Uncontrolled keeps
// its own state even when it reports changes (the cookie recipe).
const internal = ref(props.defaultOpen);
const open = computed(() => props.open ?? internal.value);
function setOpen(value: boolean) {
    if (props.open === undefined) internal.value = value;
    emit("update:open", value);
    emit("openChange", value);
}
function setOpenMobile(value: boolean) {
    openMobile.value = value;
}
function toggleSidebar() {
    if (isMobile.value) openMobile.value = !openMobile.value;
    else setOpen(!open.value);
}

// Not while typing: in a field, Ctrl/⌘+B belongs to the field, and a
// handler that already took the key wins.
function handleKeyDown(event: KeyboardEvent) {
    const target = event.target as Element | null;
    if (
        event.defaultPrevented ||
        target?.closest?.(
            "input, textarea, select, [contenteditable]:not([contenteditable='false'])",
        )
    ) {
        return;
    }
    if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
    ) {
        event.preventDefault();
        toggleSidebar();
    }
}

// Whether the wrapper is narrower than the mobile threshold. Measured on the
// element, not the window: the wrapper is what the container variant reads.
let observer: ResizeObserver | undefined;
onMounted(() => {
    window.addEventListener("keydown", handleKeyDown);
    if (!wrapper.value) return;
    observer = new ResizeObserver(([entry]) => {
        if (!entry) return;
        const rem = Number.parseFloat(
            getComputedStyle(document.documentElement).fontSize,
        );
        isMobile.value =
            entry.contentRect.width < SIDEBAR_MOBILE_THRESHOLD_REM * rem;
    });
    observer.observe(wrapper.value);
});
onBeforeUnmount(() => {
    window.removeEventListener("keydown", handleKeyDown);
    observer?.disconnect();
});

const state = computed(() => (open.value ? "expanded" : "collapsed"));

provide(SidebarKey, {
    state,
    open,
    setOpen,
    openMobile,
    setOpenMobile,
    isMobile,
    toggleSidebar,
});
</script>

<!-- The tooltips' Provider sits inside the wrapper: it renders no element
     (React's renders nothing either), and a renderless part above the
     wrapper would hand it its own data-slot. -->
<template>
    <div
        ref="wrapper"
        data-slot="sidebar-wrapper"
        :style="{ '--sidebar-width': SIDEBAR_WIDTH }"
        :class="
            cn(
                'palette-raised group/sidebar-wrapper @container/sidebar flex min-h-svh w-full',
                'has-[[data-slot=sidebar][data-variant=inset]]:bg-palette-base',
                props.class,
            )
        "
    >
        <Tooltip.Provider><slot /></Tooltip.Provider>
    </div>
</template>
