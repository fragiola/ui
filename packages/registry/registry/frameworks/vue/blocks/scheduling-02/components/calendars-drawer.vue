<script setup lang="ts">
import { PanelRightOpenIcon } from "@lucide/vue";
import { type ComponentPublicInstance, ref, useTemplateRef, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Drawer } from "#/ui/drawer";

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

// Narrow, the side panel goes behind this button: a drawer from the inline
// end holding the same panel (the month, the team's calendars). Controlled
// (`v-model:open`), so picking a date can close it.
const props = defineProps<{ open: boolean }>();

const emit = defineEmits<{ "update:open": [open: boolean] }>();

const trigger = useTemplateRef<ComponentPublicInstance>("trigger");
const side = ref<Side>("right");
// Opening reads the reading direction off the mounted trigger, before the
// drawer renders: the popup mounts on its side from the first frame.
watch(
    () => props.open,
    (open) => {
        if (!open) return;
        const element = trigger.value?.$el;
        side.value = inlineEnd(element instanceof Element ? element : null);
    },
    { flush: "sync" },
);
</script>

<template>
    <Drawer.Root :swipe-direction="side" :open="props.open" @update:open="(open: boolean) => emit('update:open', open)">
        <Drawer.Trigger ref="trigger" :as="Clickable.Button" variant="outline">
            <PanelRightOpenIcon class="rtl:-scale-x-100" />Calendars
        </Drawer.Trigger>
        <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Viewport :side="side">
                <Drawer.Popup :side="side">
                    <Drawer.Content>
                        <Drawer.Header>
                            <Drawer.Title>Calendars</Drawer.Title>
                            <Drawer.Description>Go to a date, and pick the calendars shown.</Drawer.Description>
                        </Drawer.Header>
                        <Drawer.Body><slot /></Drawer.Body>
                        <Drawer.Footer>
                            <Drawer.Close variant="outline" size="md">Done</Drawer.Close>
                        </Drawer.Footer>
                    </Drawer.Content>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    </Drawer.Root>
</template>
