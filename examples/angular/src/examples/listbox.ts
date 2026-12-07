import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { LISTBOX } from "#/components/ui/listbox";

// Two lists that stay on the page: a plan, one of a few, and the
// notification channels, several at once (Shift extends a range, Ctrl+A
// chooses every one). The focus moves to the options and draws its ring;
// what is chosen is the soft fill and the check. Each list is named by its
// label (`aria-labelledby`), which works on every base. Then the disabled
// state, and the same list in each surface-ring palette.
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

@Component({
    selector: "example-listbox",
    imports: [FIELD, LISTBOX],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-start gap-6">
                <div fuiFieldRoot class="w-56">
                    <label fuiFieldLabel id="plan-label">Plan</label>
                    <div fuiListboxRoot aria-labelledby="plan-label" defaultValue="team" name="plan">
                        <div fuiListboxItem value="free">Free</div>
                        <div fuiListboxItem value="team">Team</div>
                        <div fuiListboxItem value="business">Business</div>
                        <div fuiListboxItem value="enterprise" [disabled]="true">Enterprise</div>
                    </div>
                </div>
                <div fuiFieldRoot class="w-56">
                    <label fuiFieldLabel id="channels-label">Notify me by</label>
                    <div
                        fuiListboxRoot
                        [multiple]="true"
                        aria-labelledby="channels-label"
                        [value]="channels()"
                        (valueChange)="setChannels($event)"
                        class="max-h-48"
                    >
                        <div fuiListboxGroup>
                            <div fuiListboxGroupLabel>Direct</div>
                            <div fuiListboxItem value="email">Email</div>
                            <div fuiListboxItem value="sms">SMS</div>
                            <div fuiListboxItem value="push">Push</div>
                        </div>
                        <div fuiListboxSeparator></div>
                        <div fuiListboxGroup>
                            <div fuiListboxGroupLabel>Team</div>
                            <div fuiListboxItem value="slack">Slack</div>
                            <div fuiListboxItem value="teams">Teams</div>
                        </div>
                    </div>
                    <p fuiFieldDescription>{{ channels().length }} chosen</p>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div fuiListboxRoot aria-label="Region" [disabled]="true" class="w-56">
                    <div fuiListboxItem value="eu">Europe</div>
                    <div fuiListboxItem value="us">United States</div>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap gap-3">
                    @for (palette of surfaceRing; track palette) {
                        <div
                            fuiListboxRoot
                            [attr.aria-label]="palette"
                            defaultValue="b"
                            [class]="'palette-' + palette + ' w-32'"
                        >
                            <div fuiListboxItem value="a">Daily</div>
                            <div fuiListboxItem value="b">Weekly</div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ListboxExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly channels = signal<readonly string[]>(["email"]);

    protected setChannels(value: string | readonly string[] | null): void {
        this.channels.set(Array.isArray(value) ? value : []);
    }
}
