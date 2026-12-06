<script setup lang="ts">
import { ref } from "vue";
import { Checkbox } from "#/components/ui/checkbox";
import { CheckboxGroup } from "#/components/ui/checkbox-group";
import { Field } from "#/components/ui/field";

const PERMISSIONS = [
    { value: "read", label: "Read issues" },
    { value: "write", label: "Write issues" },
    { value: "admin", label: "Manage the project" },
];

// A role's permissions in the default look: a CheckboxGroup whose value is
// the list of checked permissions (`v-model:value`), and a parent checkbox
// (`parent`, with the group's `all-values`) that checks or clears them all
// and shows the mixed dash while only some are checked. Then the disabled
// group.
const value = ref<string[]>(["read"]);
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <CheckboxGroup
            v-model:value="value"
            aria-labelledby="permissions-label"
            :all-values="PERMISSIONS.map((permission) => permission.value)"
            class="max-w-sm"
        >
            <Field.ChoiceRoot>
                <Checkbox.Root id="permissions-all" parent>
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <Field.Label id="permissions-label" for="permissions-all">Editor permissions</Field.Label>
            </Field.ChoiceRoot>
            <div class="flex flex-col gap-2 ps-7">
                <Field.ChoiceRoot v-for="permission in PERMISSIONS" :key="permission.value">
                    <Checkbox.Root :id="`permission-${permission.value}`" :value="permission.value">
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label :for="`permission-${permission.value}`">{{ permission.label }}</Field.Label>
                </Field.ChoiceRoot>
            </div>
        </CheckboxGroup>
        <p class="text-sm text-palette-accent/85">Granted: {{ value.length ? value.join(", ") : "nothing" }}</p>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <CheckboxGroup aria-label="Notifications, disabled" :default-value="['email']" disabled>
                <Field.ChoiceRoot>
                    <Checkbox.Root id="notify-email" value="email">
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label for="notify-email">Email</Field.Label>
                </Field.ChoiceRoot>
                <Field.ChoiceRoot>
                    <Checkbox.Root id="notify-sms" value="sms">
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label for="notify-sms">SMS</Field.Label>
                </Field.ChoiceRoot>
            </CheckboxGroup>
        </div>
    </div>
</template>
