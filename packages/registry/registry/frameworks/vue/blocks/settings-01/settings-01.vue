<script setup lang="ts">
import { type HTMLAttributes, ref, useTemplateRef } from "vue";
import { Text } from "#/atoms/text";
import DangerSection from "#/blocks/settings-01/components/danger-section.vue";
import NotificationsSection from "#/blocks/settings-01/components/notifications-section.vue";
import ProfileSection from "#/blocks/settings-01/components/profile-section.vue";
import SectionNav from "#/blocks/settings-01/components/section-nav.vue";
import { type SectionId, SECTIONS } from "#/blocks/settings-01/components/sections";
import SecuritySection from "#/blocks/settings-01/components/security-section.vue";
import { cn } from "#/lib/cn";
import { Toast } from "#/ui/toast";

// Settings 01 — an account's settings: a section nav beside the sections
// (profile with an avatar upload, notification switches, security with the
// password, two-factor authentication and the sessions, and the danger
// zone). The sections scroll inside the block; the nav scrolls to one,
// moves the focus to its heading and follows the scroll. Every form ends in
// a toast, on the fixtures in `data.ts`. Mount it in the app's settings
// route: it fills the height it is given. Narrower than 48rem the nav goes
// above the sections.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const scroller = useTemplateRef<HTMLDivElement>("scroller");
const current = ref<SectionId>("profile");

// The section whose top has passed the scroller's top is current; the
// last one once the scroller reaches its end.
const follow = () => {
    const box = scroller.value;
    if (!box) return;
    const top = box.getBoundingClientRect().top;
    let found: SectionId = SECTIONS[0].id;
    for (const { id } of SECTIONS) {
        const section = box.querySelector(`[data-section="${id}"]`);
        if (section && section.getBoundingClientRect().top - top <= 32) found = id;
    }
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) found = "danger";
    current.value = found;
};

const go = (id: SectionId) => {
    const heading = scroller.value?.querySelector<HTMLElement>(`[data-section="${id}"] h2`);
    heading?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
    current.value = id;
};
</script>

<template>
    <Toast.Provider>
        <div
            :class="
                cn(
                    'palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast',
                    props.class,
                )
            "
        >
            <div
                class="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4 p-4 @3xl:flex-row @3xl:gap-8 @3xl:p-8"
            >
                <div class="flex shrink-0 flex-col gap-4 @3xl:w-48">
                    <header class="flex flex-col gap-1">
                        <Text.Heading>Settings</Text.Heading>
                        <p class="text-sm text-palette-accent/85">Your account and how it reaches you.</p>
                    </header>
                    <SectionNav :current="current" @select="go" />
                </div>
                <div ref="scroller" class="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-1" @scroll="follow">
                    <ProfileSection />
                    <NotificationsSection />
                    <SecuritySection />
                    <DangerSection />
                </div>
            </div>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
