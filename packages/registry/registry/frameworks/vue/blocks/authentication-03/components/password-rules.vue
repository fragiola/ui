<script setup lang="ts">
import { CircleCheckIcon, CircleIcon } from "@lucide/vue";
import { PASSWORD_RULES } from "#/blocks/authentication-03/data";
import { cn } from "#/lib/cn";

// The password's rules, checked as it is typed: a met rule turns to the
// content colour with a green check, an unmet one stays secondary text
// with an empty circle. The list describes the input (its `id` is the
// input's `aria-describedby`), and each rule says in words whether it is
// met, so a screen reader hears what the eye sees.
const props = defineProps<{ id: string; password: string }>();
</script>

<template>
    <ul :id="props.id" aria-label="Password rules" class="flex flex-col gap-1.5">
        <li
            v-for="rule in PASSWORD_RULES"
            :key="rule.id"
            :class="
                cn(
                    'flex items-center gap-2 text-sm',
                    rule.test(props.password) ? 'text-palette-contrast' : 'text-palette-accent/85',
                )
            "
        >
            <CircleCheckIcon
                v-if="rule.test(props.password)"
                aria-hidden="true"
                class="palette-green size-icon shrink-0 text-palette-accent"
            />
            <CircleIcon v-else aria-hidden="true" class="size-icon shrink-0" />
            <span
                >{{ rule.label
                }}<span class="sr-only">{{ rule.test(props.password) ? " (met)" : " (not met yet)" }}</span></span
            >
        </li>
    </ul>
</template>
