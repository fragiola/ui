<script setup lang="ts">
import { ChevronDownIcon } from "@lucide/vue";
import { Accordion } from "#/components/ui/accordion";

// A pricing page's FAQ, in the default look. The accordion is a panel on
// the floor (a line border, no fill of its own); open items read the same
// as closed ones, only the chevron turns. More than one item can be open at
// once — `:open-multiple="false"` on the root keeps one. Then the one state
// a reader needs, a disabled item. An accordion has no colour of its own,
// so there is no palettes row.
//
// The root carries a width. The preview centres its demo with flex, so a
// widthless root shrinks to its closed triggers and then stretches to the
// panel's paragraph on open — the whole demo jumped. Width comes from the
// container, never from the item.
const FAQ = [
    {
        question: "Can I change my plan later?",
        answer: "Yes. Upgrades apply at once and are prorated; downgrades take effect at the end of the billing period.",
    },
    {
        question: "How do refunds work?",
        answer: "Annual plans can be refunded in full within 30 days. Monthly plans are not refunded, but you can cancel at any time.",
    },
    {
        question: "Do you offer a discount for nonprofits?",
        answer: "Yes. Write to us from your organisation's address and we apply 50% off every plan.",
    },
];
</script>

<template>
    <div class="palette-surface flex w-full max-w-xl flex-col gap-6 bg-palette-base text-palette-contrast">
        <Accordion.Root>
            <Accordion.Item v-for="item in FAQ" :key="item.question">
                <Accordion.Header>
                    <Accordion.Trigger>
                        {{ item.question }}
                        <ChevronDownIcon class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180" />
                    </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Panel>
                    <Accordion.Content>{{ item.answer }}</Accordion.Content>
                </Accordion.Panel>
            </Accordion.Item>
        </Accordion.Root>

        <!-- a captioned row: the caption is a <span>, not a heading -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">disabled</span>
            <Accordion.Root>
                <Accordion.Item disabled>
                    <Accordion.Header>
                        <Accordion.Trigger>
                            Enterprise contracts
                            <ChevronDownIcon class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180" />
                        </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel>
                        <Accordion.Content>Talk to sales for a custom contract.</Accordion.Content>
                    </Accordion.Panel>
                </Accordion.Item>
            </Accordion.Root>
        </div>
    </div>
</template>
