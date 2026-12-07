import { Component, signal } from "@angular/core";
import { TEXT } from "#/atoms/text";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import { PREFERENCES } from "#/blocks/settings-01/data";
import { CARD } from "#/ui/card";
import { Separator } from "#/ui/separator";
import { SWITCH } from "#/ui/switch";

let next = 0;

// What reaches the account by email: one switch per kind of notification,
// named by its label and described by its sentence. A switch applies at
// once, as a setting does, with no save. The host is `contents`: the
// section is its own.
@Component({
    selector: "[fuiNotificationsSection]",
    imports: [TEXT, SettingsSection, CARD, Separator, SWITCH],
    host: { class: "contents" },
    template: `
        <section fuiSettingsSection section="notifications" heading="Notifications" description="Choose what we email you about.">
            <div fuiCardRoot>
                <div fuiCardContent [class]="stack">
                    @for (pref of preferences; track pref.id; let index = $index) {
                        <div [class]="stack">
                            @if (index > 0) {
                                <div fuiSeparator></div>
                            }
                            <div [class]="row">
                                <div [class]="text">
                                    <label fuiTextLabel [attr.for]="id + '-' + pref.id">{{ pref.label }}</label>
                                    <span [id]="id + '-' + pref.id + '-description'" [class]="secondary">{{ pref.description }}</span>
                                </div>
                                <button
                                    fuiSwitchRoot
                                    [id]="id + '-' + pref.id"
                                    [attr.aria-describedby]="id + '-' + pref.id + '-description'"
                                    [checked]="on()[pref.id] ?? false"
                                    (checkedChange)="set(pref.id, $event)"
                                >
                                    <span fuiSwitchThumb></span>
                                </button>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </section>
    `,
})
export class NotificationsSection {
    protected readonly stack = "flex flex-col gap-4";
    protected readonly row = "flex items-start justify-between gap-4";
    protected readonly text = "flex min-w-0 flex-col gap-1";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly id = `notifications-${next++}`;
    protected readonly preferences = PREFERENCES;
    protected readonly on = signal<Record<string, boolean>>(
        Object.fromEntries(PREFERENCES.map((pref) => [pref.id, pref.on])),
    );

    protected set(id: string, checked: boolean) {
        this.on.update((all) => ({ ...all, [id]: checked }));
    }
}
