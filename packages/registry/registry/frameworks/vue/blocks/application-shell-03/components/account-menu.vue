<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";
import { ACCOUNT, USER } from "#/blocks/application-shell-03/data";
import { Avatar } from "#/ui/avatar";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Toast, type ToastData } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// The avatar at the end of the header and the account's menu: who is
// signed in, the account's pages (the `navigate` event), and sign out (the
// app's to wire: a toast says what would happen). The menu's trigger is the
// tooltip's, worn by a Clickable (React's nested `render`: the `#render`
// slot hands the menu trigger's props to the tooltip's).
const emit = defineEmits<{ navigate: [page: string] }>();
const toasts = Toast.useToastManager<ToastData>();

function signOut() {
    toasts.add({
        title: "Signed out",
        description: `${USER.email} is signed out on this device.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Tooltip.Root>
        <DropdownMenu.Root>
            <DropdownMenu.Trigger :aria-label="`${USER.name}, account menu`">
                <template #render="{ props: trigger, children }">
                    <Tooltip.Trigger :as="Clickable.Button" variant="icon" shape="square" class="rounded-full" v-bind="trigger">
                        <component :is="children" />
                    </Tooltip.Trigger>
                </template>
                <Avatar.Root class="size-8">
                    <Avatar.Fallback>{{ USER.initials }}</Avatar.Fallback>
                </Avatar.Root>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end">
                <DropdownMenu.Group>
                    <DropdownMenu.Label>
                        <span class="block font-medium text-palette-contrast">{{ USER.name }}</span>
                        <span class="block">{{ USER.email }}</span>
                    </DropdownMenu.Label>
                    <DropdownMenu.Item v-for="page in ACCOUNT" :key="page.id" @click="emit('navigate', page.id)">{{ page.title }}</DropdownMenu.Item>
                </DropdownMenu.Group>
                <DropdownMenu.Separator />
                <DropdownMenu.Item @click="signOut">Sign out</DropdownMenu.Item>
            </DropdownMenu.Content>
        </DropdownMenu.Root>
        <Tooltip.Content>Account</Tooltip.Content>
    </Tooltip.Root>
</template>
