"use client";

import { PasswordCard } from "#/blocks/settings-01/components/password-card";
import { SessionsCard } from "#/blocks/settings-01/components/sessions-card";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import { TwoFactorCard } from "#/blocks/settings-01/components/two-factor-card";

// Security: the password, two-factor authentication and the sessions
// signed in to the account.
export function SecuritySection() {
    return (
        <SettingsSection
            id="security"
            title="Security"
            description="Keep your account yours."
        >
            <PasswordCard />
            <TwoFactorCard />
            <SessionsCard />
        </SettingsSection>
    );
}
