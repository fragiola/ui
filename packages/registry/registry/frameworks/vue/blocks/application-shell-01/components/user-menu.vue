<script setup lang="ts">
import {
    ChevronsUpDownIcon,
    CircleCheckIcon,
    LogOutIcon,
    SettingsIcon,
    SparklesIcon,
} from "@lucide/vue";
import { USER } from "#/blocks/application-shell-01/data";
import { Avatar } from "#/ui/avatar";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Sidebar } from "#/ui/sidebar";
import { Toast, type ToastData } from "#/ui/toast";

// The signed-in user at the foot of the column: a menu button with the
// avatar, name and email (the avatar alone in icon mode) that opens the
// account's menu beside the column. Settings goes to its page (the
// `settings` event); the plan and sign-out are the app's to wire, a toast
// says what would happen.
const emit = defineEmits<{ settings: [] }>();
const toasts = Toast.useToastManager<ToastData>();

function upgrade() {
    toasts.add({
        title: "Upgrade requested",
        description: "We will email you the plans.",
        data: { icon: SparklesIcon, palette: "palette-green" },
    });
}

function logOut() {
    toasts.add({
        title: "Signed out",
        description: `${USER.email} is signed out on this device.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Sidebar.Menu>
        <Sidebar.MenuItem>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger :as="Sidebar.MenuButton" size="lg" :aria-label="`${USER.name}, account menu`">
                    <Avatar.Root class="size-8">
                        <Avatar.Fallback>{{ USER.initials }}</Avatar.Fallback>
                    </Avatar.Root>
                    <span class="flex min-w-0 flex-col leading-tight">
                        <span class="truncate font-medium text-palette-contrast">{{ USER.name }}</span>
                        <span class="truncate text-xs">{{ USER.email }}</span>
                    </span>
                    <ChevronsUpDownIcon class="ms-auto" />
                </DropdownMenu.Trigger>
                <DropdownMenu.Content side="inline-end" align="end">
                    <DropdownMenu.Group>
                        <DropdownMenu.Label>{{ USER.email }}</DropdownMenu.Label>
                        <DropdownMenu.Item @click="upgrade">
                            <SparklesIcon />
                            Upgrade plan
                        </DropdownMenu.Item>
                        <DropdownMenu.Item @click="emit('settings')">
                            <SettingsIcon />
                            Settings
                        </DropdownMenu.Item>
                    </DropdownMenu.Group>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item @click="logOut">
                        <LogOutIcon />
                        Log out
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Root>
        </Sidebar.MenuItem>
    </Sidebar.Menu>
</template>
