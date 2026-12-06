"use client";

import { CircleCheckIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { ACCOUNT, USER } from "#/blocks/application-shell-03/data";
import { Avatar } from "#/ui/avatar";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Toast, type ToastData } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// The avatar at the end of the header and the account's menu: who is
// signed in, the account's pages, and sign out (the app's to wire: a toast
// says what would happen).
export function AccountMenu({
    onNavigate,
}: {
    onNavigate: (page: string) => void;
}) {
    const toasts = Toast.useToastManager<ToastData>();
    return (
        <Tooltip.Root>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger
                    render={
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    variant="icon"
                                    shape="square"
                                    className="rounded-full"
                                />
                            }
                        />
                    }
                    aria-label={`${USER.name}, account menu`}
                >
                    <Avatar.Root className="size-8">
                        <Avatar.Fallback>{USER.initials}</Avatar.Fallback>
                    </Avatar.Root>
                </DropdownMenu.Trigger>
                <DropdownMenu.Content align="end">
                    <DropdownMenu.Group>
                        <DropdownMenu.Label>
                            <span className="block font-medium text-palette-contrast">
                                {USER.name}
                            </span>
                            <span className="block">{USER.email}</span>
                        </DropdownMenu.Label>
                        {ACCOUNT.map((page) => (
                            <DropdownMenu.Item
                                key={page.id}
                                onClick={() => onNavigate(page.id)}
                            >
                                {page.title}
                            </DropdownMenu.Item>
                        ))}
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
                        Sign out
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Root>
            <Tooltip.Content>Account</Tooltip.Content>
        </Tooltip.Root>
    );
}
