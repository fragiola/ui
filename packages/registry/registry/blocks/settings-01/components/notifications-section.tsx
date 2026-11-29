"use client";

import { useId, useState } from "react";
import { Text } from "#/atoms/text";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import { PREFERENCES } from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Separator } from "#/ui/separator";
import { Switch } from "#/ui/switch";

// What reaches the account by email: one switch per kind of notification,
// named by its label and described by its sentence. A switch applies at
// once, as a setting does, with no save.
export function NotificationsSection() {
    const id = useId();
    const [on, setOn] = useState<Record<string, boolean>>(() =>
        Object.fromEntries(PREFERENCES.map((pref) => [pref.id, pref.on])),
    );
    return (
        <SettingsSection
            id="notifications"
            title="Notifications"
            description="Choose what we email you about."
        >
            <Card.Root>
                <Card.Content className="flex flex-col gap-4">
                    {PREFERENCES.map((pref, index) => (
                        <div key={pref.id} className="flex flex-col gap-4">
                            {index > 0 && <Separator />}
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex min-w-0 flex-col gap-1">
                                    <Text.Label htmlFor={`${id}-${pref.id}`}>
                                        {pref.label}
                                    </Text.Label>
                                    <span
                                        id={`${id}-${pref.id}-description`}
                                        className="text-sm text-palette-accent/85"
                                    >
                                        {pref.description}
                                    </span>
                                </div>
                                <Switch.Root
                                    id={`${id}-${pref.id}`}
                                    aria-describedby={`${id}-${pref.id}-description`}
                                    checked={on[pref.id] ?? false}
                                    onCheckedChange={(checked) =>
                                        setOn((all) => ({
                                            ...all,
                                            [pref.id]: checked,
                                        }))
                                    }
                                >
                                    <Switch.Thumb />
                                </Switch.Root>
                            </div>
                        </div>
                    ))}
                </Card.Content>
            </Card.Root>
        </SettingsSection>
    );
}
