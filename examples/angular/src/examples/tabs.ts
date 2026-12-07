import { Component } from "@angular/core";
import { TABS } from "#/components/ui/tabs";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the "on" marks (the tab's underline, its focus ring) take colour.
// Literal here because examples are published source (the code panel shows
// this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A settings page's sections, in the default look: the tabs carry no palette
// class and take the floor's. The current tab is `soft` with contrast text,
// and the underline under it (the Indicator, which slides between tabs) is
// `ring`, the colour of every "on" mark. Then the states a reader needs (a
// disabled tab, the vertical orientation), and last the same tabs in each
// surface-ring palette: only the underline and the focus ring change.
@Component({
    selector: "example-tabs",
    imports: [TABS],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiTabsRoot defaultValue="account">
                <div fuiTabsList>
                    <button fuiTabsTab value="account">Account</button>
                    <button fuiTabsTab value="password">Password</button>
                    <button fuiTabsTab value="team">Team</button>
                    <button fuiTabsTab value="sso" [disabled]="true">SSO</button>
                    <span fuiTabsIndicator></span>
                </div>

                <div fuiTabsPanel value="account">
                    <p class="text-sm text-palette-accent/85">Your name, email and avatar, as your team sees them.</p>
                </div>
                <div fuiTabsPanel value="password">
                    <p class="text-sm text-palette-accent/85">Change your password, or sign out of other devices.</p>
                </div>
                <div fuiTabsPanel value="team">
                    <p class="text-sm text-palette-accent/85">Invite people and choose what each one can edit.</p>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                <div fuiTabsRoot defaultValue="general" orientation="vertical">
                    <div fuiTabsList>
                        <button fuiTabsTab value="general">General</button>
                        <button fuiTabsTab value="billing">Billing</button>
                        <button fuiTabsTab value="notifications">Notifications</button>
                        <span fuiTabsIndicator></span>
                    </div>

                    <div fuiTabsPanel value="general">
                        <p class="text-sm text-palette-accent/85">Workspace name, language and time zone.</p>
                    </div>
                    <div fuiTabsPanel value="billing">
                        <p class="text-sm text-palette-accent/85">Plan, invoices and payment method.</p>
                    </div>
                    <div fuiTabsPanel value="notifications">
                        <p class="text-sm text-palette-accent/85">What we email you about, and how often.</p>
                    </div>
                </div>
            </div>

            <!-- the same tabs, only their palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap gap-6">
                    @for (palette of palettes; track palette) {
                        <div fuiTabsRoot defaultValue="on" [class]="'palette-' + palette">
                            <div fuiTabsList [attr.aria-label]="palette">
                                <button fuiTabsTab value="on">On</button>
                                <button fuiTabsTab value="off">Off</button>
                                <span fuiTabsIndicator></span>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class TabsExample {
    protected readonly palettes = SURFACE_RING;
}
