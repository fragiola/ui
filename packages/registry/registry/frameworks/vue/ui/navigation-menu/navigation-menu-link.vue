<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { AsProp } from "@fragiola/primitives-vue/render";
import { computed, type HTMLAttributes, inject, useAttrs } from "vue";
import { Text } from "#/atoms/text";
import { cn } from "#/lib/cn";

// Link — wears Text.Link through `as` (a router's link replaces it the same
// way). The active state is a role (`data-active:text-palette-contrast`).
// With `close-on-click` it closes the menu when pressed, after the
// consumer's own `@click` (unless that prevented the default).
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    /** Close the menu when the link is pressed (Base UI's prop). */
    closeOnClick?: boolean;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
const attrs = useAttrs();
const close = inject<((event: Event) => void) | null>(
    Symbol.for("fragiola.navigation-menu.close"),
    null,
);
const forwarded = computed(() => {
    const { onClick: _, ...rest } = attrs;
    return rest;
});
function press(event: MouseEvent) {
    const own = attrs.onClick as
        | ((event: MouseEvent) => void)
        | ((event: MouseEvent) => void)[]
        | undefined;
    for (const listener of [own ?? []].flat()) listener(event);
    if (props.closeOnClick && !event.defaultPrevented) close?.(event);
}
</script>

<template>
    <NavigationMenuPrimitive.Link
        data-slot="navigation-menu-link"
        v-bind="forwarded"
        :as="props.as ?? Text.Link"
        :class="cn('text-palette-accent/85 data-active:text-palette-contrast', props.class)"
        @click="press"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Link>
</template>
