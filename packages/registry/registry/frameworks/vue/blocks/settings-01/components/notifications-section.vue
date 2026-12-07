<script setup lang="ts">
import { ref, useId } from "vue";
import { Text } from "#/atoms/text";
import SettingsSection from "#/blocks/settings-01/components/settings-section.vue";
import { PREFERENCES } from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Separator } from "#/ui/separator";
import { Switch } from "#/ui/switch";

// What reaches the account by email: one switch per kind of notification,
// named by its label and described by its sentence. A switch applies at
// once, as a setting does, with no save.
const id = useId();
const on = ref<Record<string, boolean>>(Object.fromEntries(PREFERENCES.map((pref) => [pref.id, pref.on])));
</script>

<template>
    <SettingsSection id="notifications" title="Notifications" description="Choose what we email you about.">
        <Card.Root>
            <Card.Content class="flex flex-col gap-4">
                <div v-for="(pref, index) in PREFERENCES" :key="pref.id" class="flex flex-col gap-4">
                    <Separator v-if="index > 0" />
                    <div class="flex items-start justify-between gap-4">
                        <div class="flex min-w-0 flex-col gap-1">
                            <Text.Label :for="`${id}-${pref.id}`">{{ pref.label }}</Text.Label>
                            <span :id="`${id}-${pref.id}-description`" class="text-sm text-palette-accent/85">{{
                                pref.description
                            }}</span>
                        </div>
                        <Switch.Root
                            :id="`${id}-${pref.id}`"
                            :aria-describedby="`${id}-${pref.id}-description`"
                            :checked="on[pref.id] ?? false"
                            @update:checked="(checked: boolean) => (on = { ...on, [pref.id]: checked })"
                        >
                            <Switch.Thumb />
                        </Switch.Root>
                    </div>
                </div>
            </Card.Content>
        </Card.Root>
    </SettingsSection>
</template>
