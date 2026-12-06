<script setup lang="ts">
import { CircleAlertIcon, CircleCheckIcon, CloudUploadIcon, InfoIcon } from "@lucide/vue";
import { Clickable } from "#/components/atoms/clickable";
import { Toast, type ToastData } from "#/components/ui/toast";

// An editor's notifications: saving shows a toast with an Undo action,
// publishing shows one that waits for the upload and then says how it went,
// and losing the connection is announced assertively. The stack sits in the
// corner; hovering it (or F6) spreads it out and pauses the timers. A toast
// is a neutral card: its status is only the palette class on its icon.
// The last row shows the same toast with each status palette.
const STATUSES = [
    { palette: "palette-neutral", icon: InfoIcon },
    { palette: "palette-green", icon: CircleCheckIcon },
    { palette: "palette-blue", icon: CloudUploadIcon },
    { palette: "palette-orange", icon: CircleAlertIcon },
    { palette: "palette-danger", icon: CircleAlertIcon },
];

// The queue, made here and handed to the Provider: the buttons beside the
// stack add to it (inside the Provider, Toast.useToastManager reads it too).
const toasts = Toast.createToastManager<ToastData>();

function saveDraft() {
    toasts.add({
        title: "Draft saved",
        description: "Your changes to “Q3 report” were saved.",
        data: { icon: CircleCheckIcon, palette: "palette-green", action: { label: "Undo" } },
    });
}

function publish() {
    toasts.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
        loading: {
            title: "Publishing…",
            description: "Uploading 3 files.",
            data: { icon: CloudUploadIcon, palette: "palette-blue" },
        },
        success: {
            title: "Published",
            description: "The report is live.",
            data: { icon: CircleCheckIcon, palette: "palette-green" },
        },
        error: {
            title: "Publishing failed",
            data: { icon: CircleAlertIcon, palette: "palette-danger" },
        },
    });
}

function goOffline() {
    toasts.add({
        title: "Connection lost",
        description: "Retrying in 5 seconds.",
        priority: "high",
        data: { icon: CircleAlertIcon, palette: "palette-danger" },
    });
}
</script>

<template>
    <div class="palette-surface bg-palette-base text-palette-contrast">
        <Toast.Provider :toast-manager="toasts">
            <div class="flex flex-col items-start gap-4">
                <div class="flex flex-wrap gap-2">
                    <Clickable.Button class="palette-neutral" @click="saveDraft">Save draft</Clickable.Button>
                    <Clickable.Button variant="outline" @click="publish">Publish</Clickable.Button>
                    <Clickable.Button variant="outline" @click="goOffline">Go offline</Clickable.Button>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                    <div class="flex flex-wrap gap-2">
                        <Clickable.Button
                            v-for="status in STATUSES"
                            :key="status.palette"
                            variant="outline"
                            size="sm"
                            @click="
                                toasts.add({
                                    title: status.palette,
                                    description: 'The icon carries the palette.',
                                    data: { icon: status.icon, palette: status.palette },
                                })
                            "
                        >
                            {{ status.palette.replace("palette-", "") }}
                        </Clickable.Button>
                    </div>
                </div>
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    </div>
</template>
