<script setup lang="ts">
import PasswordCard from "#/blocks/settings-01/components/password-card.vue";
import SessionsCard from "#/blocks/settings-01/components/sessions-card.vue";
import SettingsSection from "#/blocks/settings-01/components/settings-section.vue";
import TwoFactorCard from "#/blocks/settings-01/components/two-factor-card.vue";

// Security: the password, two-factor authentication and the sessions
// signed in to the account.
</script>

<template>
    <SettingsSection id="security" title="Security" description="Keep your account yours.">
        <PasswordCard />
        <TwoFactorCard />
        <SessionsCard />
    </SettingsSection>
</template>
