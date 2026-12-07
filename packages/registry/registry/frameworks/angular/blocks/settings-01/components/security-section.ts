import { Component } from "@angular/core";
import { PasswordCard } from "#/blocks/settings-01/components/password-card";
import { SessionsCard } from "#/blocks/settings-01/components/sessions-card";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import { TwoFactorCard } from "#/blocks/settings-01/components/two-factor-card";

// Security: the password, two-factor authentication and the sessions
// signed in to the account. The host is `contents`: the section is its own.
@Component({
    selector: "[fuiSecuritySection]",
    imports: [SettingsSection, PasswordCard, TwoFactorCard, SessionsCard],
    host: { class: "contents" },
    template: `
        <section fuiSettingsSection section="security" heading="Security" description="Keep your account yours.">
            <div fuiPasswordCard></div>
            <div fuiTwoFactorCard></div>
            <div fuiSessionsCard></div>
        </section>
    `,
})
export class SecuritySection {}
