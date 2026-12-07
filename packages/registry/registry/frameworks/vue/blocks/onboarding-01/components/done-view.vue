<script setup lang="ts">
import { PartyPopperIcon } from "@lucide/vue";
import { computed } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { DOMAIN, PLANS, type Setup } from "#/blocks/onboarding-01/data";
import { FeaturedIcon } from "#/ui/featured-icon";

// The done view: what was set up (the name, the URL, the team's size, who
// was invited and the plan), and a way to start over. The wizard moves the
// focus to its heading.
const props = defineProps<{ setup: Setup }>();
const emit = defineEmits<{ restart: [] }>();

const rows = computed<[string, string][]>(() => {
    const setup = props.setup;
    const plan = PLANS.find((p) => p.id === setup.plan);
    return [
        ["Name", setup.name],
        ["URL", `${DOMAIN}${setup.slug}`],
        ["Team size", setup.size ?? ""],
        [
            "Invited",
            setup.invites.length === 0
                ? "No one yet"
                : `${setup.invites.length} as ${setup.role}`,
        ],
        ["Plan", plan ? `${plan.name}, ${plan.price}` : ""],
    ];
});
</script>

<template>
    <div class="flex flex-col items-center gap-4 text-center">
        <FeaturedIcon class="palette-green size-12">
            <PartyPopperIcon />
        </FeaturedIcon>
        <div class="flex flex-col gap-1">
            <Text.Heading
                as="h2"
                :data-step-heading="3"
                :tabindex="-1"
                class="outline-none"
            >{{ props.setup.name }} is ready</Text.Heading>
            <p class="text-sm text-palette-accent/85">{{
                props.setup.invites.length === 0
                    ? "Invite your team from the workspace's settings."
                    : "Your invitations are on their way."
            }}</p>
        </div>
        <dl class="grid w-full max-w-sm grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-start text-sm">
            <div v-for="[term, value] in rows" :key="term" class="contents">
                <dt class="text-palette-accent/85">{{ term }}</dt>
                <dd class="min-w-0 break-words font-medium">{{ value }}</dd>
            </div>
        </dl>
        <Clickable.Button variant="outline" @click="emit('restart')">Set up another workspace</Clickable.Button>
    </div>
</template>
