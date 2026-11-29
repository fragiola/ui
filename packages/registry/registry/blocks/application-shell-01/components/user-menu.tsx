"use client";

import {
    ChevronsUpDownIcon,
    CircleCheckIcon,
    LogOutIcon,
    SettingsIcon,
    SparklesIcon,
} from "lucide-react";
import { USER } from "#/blocks/application-shell-01/data";
import { Avatar } from "#/ui/avatar";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Sidebar } from "#/ui/sidebar";
import { Toast, type ToastData } from "#/ui/toast";

// The signed-in user at the foot of the column: a menu button with the
// avatar, name and email (the avatar alone in icon mode) that opens the
// account's menu beside the column. Settings goes to its page; the plan and
// sign-out are the app's to wire, a toast says what would happen.
export function UserMenu({ onSettings }: { onSettings: () => void }) {
    const toasts = Toast.useToastManager<ToastData>();
    return (
        <Sidebar.Menu>
            <Sidebar.MenuItem>
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger
                        render={<Sidebar.MenuButton size="lg" />}
                        aria-label={`${USER.name}, account menu`}
                    >
                        <Avatar.Root className="size-8 rounded-md">
                            <Avatar.Fallback className="rounded-md">
                                {USER.initials}
                            </Avatar.Fallback>
                        </Avatar.Root>
                        <span className="flex min-w-0 flex-col leading-tight">
                            <span className="truncate font-medium text-palette-contrast">
                                {USER.name}
                            </span>
                            <span className="truncate text-xs">
                                {USER.email}
                            </span>
                        </span>
                        <ChevronsUpDownIcon className="ms-auto" />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content side="inline-end" align="end">
                        <DropdownMenu.Group>
                            <DropdownMenu.Label>
                                {USER.email}
                            </DropdownMenu.Label>
                            <DropdownMenu.Item
                                onClick={() =>
                                    toasts.add({
                                        title: "Upgrade requested",
                                        description:
                                            "We will email you the plans.",
                                        data: {
                                            icon: <SparklesIcon />,
                                            palette: "palette-green",
                                        },
                                    })
                                }
                            >
                                <SparklesIcon />
                                Upgrade plan
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onClick={onSettings}>
                                <SettingsIcon />
                                Settings
                            </DropdownMenu.Item>
                        </DropdownMenu.Group>
                        <DropdownMenu.Separator />
                        <DropdownMenu.Item
                            onClick={() =>
                                toasts.add({
                                    title: "Signed out",
                                    description: `${USER.email} is signed out on this device.`,
                                    data: {
                                        icon: <CircleCheckIcon />,
                                        palette: "palette-green",
                                    },
                                })
                            }
                        >
                            <LogOutIcon />
                            Log out
                        </DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Root>
            </Sidebar.MenuItem>
        </Sidebar.Menu>
    );
}
