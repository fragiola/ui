"use client";

import { CircleCheckIcon, LaptopIcon, SmartphoneIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { revokeSession, SESSIONS } from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// The devices signed in to the account, this one marked current. Revoke
// signs one out (`revokeSession`) and removes its row; "Sign out of other
// sessions" revokes every one but this. The focus goes to the card's title
// once the row that held it is gone.
export function SessionsCard() {
    const toasts = Toast.useToastManager<ToastData>();
    const id = useId();
    const title = useRef<HTMLHeadingElement>(null);
    const [sessions, setSessions] = useState(SESSIONS);
    const [pending, setPending] = useState<string>();
    const others = sessions.filter((session) => !session.current);
    const othersKey = others.map((session) => session.id).join();

    async function revoke(ids: string[], what: string) {
        setPending(ids.join());
        await Promise.all(ids.map(revokeSession));
        setPending(undefined);
        setSessions((all) =>
            all.filter((session) => !ids.includes(session.id)),
        );
        title.current?.focus();
        toasts.add({
            title: "Signed out",
            description: `${what} no longer has access.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Card.Root>
            <Card.Header>
                <Card.Title
                    ref={title}
                    id={`${id}-title`}
                    tabIndex={-1}
                    className="outline-none"
                >
                    Sessions
                </Card.Title>
                <Card.Description>
                    Sign out of the devices you do not recognise.
                </Card.Description>
            </Card.Header>
            <Card.Content>
                <ul
                    aria-labelledby={`${id}-title`}
                    className="flex flex-col gap-3"
                >
                    {sessions.map((session) => {
                        const Icon =
                            session.kind === "phone"
                                ? SmartphoneIcon
                                : LaptopIcon;
                        return (
                            <li
                                key={session.id}
                                className="flex items-center gap-3"
                            >
                                <Icon
                                    aria-hidden="true"
                                    className="size-icon shrink-0 text-palette-accent/85"
                                />
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="font-medium break-words">
                                        {session.device} · {session.place}
                                    </span>
                                    <span className="text-xs text-palette-accent/85">
                                        {session.seen}
                                    </span>
                                </span>
                                {session.current ? (
                                    <Badge
                                        variant="soft"
                                        className="palette-green"
                                    >
                                        This device
                                    </Badge>
                                ) : (
                                    <Clickable.Button
                                        variant="outline"
                                        size="sm"
                                        disabled={pending !== undefined}
                                        aria-label={`Revoke ${session.device}`}
                                        onClick={() =>
                                            revoke([session.id], session.device)
                                        }
                                    >
                                        {pending === session.id && (
                                            <Spinner aria-hidden />
                                        )}
                                        Revoke
                                    </Clickable.Button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </Card.Content>
            {others.length > 1 && (
                <Card.Footer className="justify-end">
                    <Clickable.Button
                        variant="ghost"
                        size="sm"
                        disabled={pending !== undefined}
                        onClick={() =>
                            revoke(
                                others.map((session) => session.id),
                                `Every other device`,
                            )
                        }
                    >
                        {pending === othersKey && <Spinner aria-hidden />}
                        Sign out of other sessions
                    </Clickable.Button>
                </Card.Footer>
            )}
        </Card.Root>
    );
}
