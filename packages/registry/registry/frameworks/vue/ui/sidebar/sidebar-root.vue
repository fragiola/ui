<script setup lang="ts">
import { computed, type HTMLAttributes, provide } from "vue";
import { foundation } from "#/families/foundation";
import { useDirection } from "#/lib/base";
import { cn } from "#/lib/cn";
import { Drawer } from "#/ui/drawer";
import { SidebarRootKey, useSidebar } from "./sidebar-provider.vue";

// Root — three nested elements on desktop, each with one job (React's
// ui/sidebar.tsx details them): `sidebar` is the sticky flex item whose
// WIDTH collapses (0 off canvas, the icon rail in icon mode), `container`
// clips on the inline axis and holds the floating/inset gutter, `inner` is
// the painted panel, anchored to the far edge so it slides out. The widths
// read `--sidebar-gutter` and `--sidebar-frame`, set per variant. Narrower
// than the threshold it is a Drawer, on the physical edge the reading
// direction gives `side`. The consumer's attributes land on the sidebar
// element (desktop, or the Drawer's popup on mobile).
defineOptions({ inheritAttrs: false });
const props = withDefaults(
    defineProps<{
        side?: "start" | "end";
        variant?: "sidebar" | "floating" | "inset";
        collapsible?: "offcanvas" | "icon" | "none";
        class?: HTMLAttributes["class"];
    }>(),
    { side: "start", variant: "sidebar", collapsible: "offcanvas" },
);

const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
const direction = useDirection();

provide(SidebarRootKey, { collapsible: computed(() => props.collapsible) });

// The Drawer's side is physical; `start` is the left edge only in LTR.
const edge = computed(() =>
    (props.side === "start") === (direction.value === "ltr") ? "left" : "right",
);
// Only the palette crosses into the portalled popup. The rest of `class`
// places the desktop column and would misplace the Drawer.
const palette = computed(() =>
    typeof props.class === "string"
        ? props.class.split(/\s+/).filter((name) => name.startsWith("palette-"))
        : [],
);

const rootClass = computed(() =>
    cn(
        "palette-raised group/sidebar text-palette-contrast",
        "hidden @2xl/sidebar:block",
        // z-10: sticky makes a stacking context, and the Inset after it is
        // positioned: without it the Inset paints over the part of the Rail
        // that straddles the edge.
        "sticky top-0 z-10 h-svh max-h-full shrink-0 self-start",
        "w-(--sidebar-width) transition-[width] duration-200 ease-linear motion-reduce:transition-none",
        "data-[collapsible=offcanvas]:w-0",
        // The icon rail is spacing units (3rem at the default density), so
        // it follows the density axis; `--sidebar-width-icon` overrides it.
        "[--sidebar-rail:var(--sidebar-width-icon,calc(var(--spacing)*12))]",
        "data-[collapsible=icon]:w-[calc(var(--sidebar-rail)+2*var(--sidebar-gutter)+var(--sidebar-frame))]",
        props.variant === "sidebar" &&
            "[--sidebar-frame:1px] [--sidebar-gutter:0px]",
        props.variant === "floating" &&
            "[--sidebar-frame:2px] [--sidebar-gutter:calc(var(--spacing)*2)]",
        props.variant === "inset" &&
            "[--sidebar-frame:0px] [--sidebar-gutter:calc(var(--spacing)*2)]",
        props.class,
    ),
);

const containerClass = computed(() =>
    cn(
        "flex size-full overflow-x-clip p-(--sidebar-gutter)",
        // Off canvas is out of reach, not only out of sight, once the slide
        // has finished (visibility transitions discretely). Not `inert`: the
        // Rail renders in here and must stay clickable.
        "transition-[visibility] duration-200 motion-reduce:transition-none",
        "group-data-[collapsible=offcanvas]/sidebar:invisible",
        // The inner panel is anchored to the edge away from the side, so it
        // leaves by the side it lives on.
        props.side === "start" ? "justify-end" : "justify-start",
    ),
);

const innerClass = computed(() =>
    cn(
        "flex h-full w-full min-w-0 flex-col bg-palette-base",
        props.collapsible === "offcanvas" &&
            "w-[calc(var(--sidebar-width)-2*var(--sidebar-gutter))] shrink-0",
        props.variant === "sidebar" && "border-palette-line",
        props.variant === "sidebar" && props.side === "start" && "border-e",
        props.variant === "sidebar" && props.side === "end" && "border-s",
        // The raised frame without its palette class: the Root declares the
        // palette, and a swap on it must reach this card.
        props.variant === "floating" &&
            foundation.panel({ class: "shadow-sm" }),
    ),
);
</script>

<template>
    <div
        v-if="props.collapsible === 'none'"
        data-slot="sidebar"
        :data-variant="props.variant"
        :data-side="props.side"
        v-bind="$attrs"
        :class="
            cn(
                'palette-raised flex h-full w-(--sidebar-width) flex-col bg-palette-base text-palette-contrast',
                props.class,
            )
        "
    >
        <slot />
    </div>
    <Drawer.Root
        v-else-if="isMobile"
        :open="openMobile"
        :swipe-direction="edge"
        @update:open="setOpenMobile"
    >
        <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Viewport :side="edge">
                <Drawer.Popup
                    :side="edge"
                    data-slot="sidebar"
                    data-mobile="true"
                    v-bind="$attrs"
                    :class="cn('palette-raised w-72 text-palette-contrast', palette)"
                >
                    <Drawer.Content :show-close="false" class="h-full">
                        <Drawer.Title class="sr-only">Sidebar</Drawer.Title>
                        <Drawer.Description class="sr-only">Displays the mobile sidebar.</Drawer.Description>
                        <slot />
                    </Drawer.Content>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    </Drawer.Root>
    <div
        v-else
        data-slot="sidebar"
        :data-state="state"
        :data-collapsible="state === 'collapsed' ? props.collapsible : ''"
        :data-variant="props.variant"
        :data-side="props.side"
        v-bind="$attrs"
        :class="rootClass"
    >
        <div
            data-slot="sidebar-container"
            :class="containerClass"
        >
            <div
                data-slot="sidebar-inner"
                :class="innerClass"
            >
                <slot />
            </div>
        </div>
    </div>
</template>
