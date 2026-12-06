<script setup lang="ts">
import Actions from "./steps-actions.vue";
import CompletedContent from "./steps-completed-content.vue";
import Content from "./steps-content.vue";
import Description from "./steps-description.vue";
import Indicator from "./steps-indicator.vue";
import Item from "./steps-item.vue";
import List from "./steps-list.vue";
import NextTrigger from "./steps-next-trigger.vue";
import PrevTrigger from "./steps-prev-trigger.vue";
import Root from "./steps-root.vue";
import Separator from "./steps-separator.vue";
import Text from "./steps-text.vue";
import Trigger from "./steps-trigger.vue";
import Title from "./steps-title.vue";
import type { Step } from "./index";

// Template.Simple — the common process: the steps, the current step's
// content, Back and Next. A step's content is its `content` text, or the
// `#step` slot (`{ step, index }`) for markup; `#completed` is what shows
// once every step is done. `linear`, `is-step-valid`, `v-model:step` and the
// orientation, and the consumer's `class`, fall through to Root.
const props = withDefaults(
    defineProps<{
        steps: readonly Step[];
        /** Names the list of steps (default "Progress"). */
        ariaLabel?: string;
    }>(),
    { ariaLabel: "Progress" },
);
</script>

<template>
    <Root :count="props.steps.length">
        <List :aria-label="props.ariaLabel">
            <Item v-for="(step, index) in props.steps" :key="index" :index="index">
                <Trigger>
                    <Indicator />
                    <Text>
                        <Title>{{ step.title }}</Title>
                        <Description v-if="step.description">{{ step.description }}</Description>
                    </Text>
                </Trigger>
                <Separator v-if="index < props.steps.length - 1" />
            </Item>
        </List>
        <Content v-for="(step, index) in props.steps" :key="index" :index="index">
            <slot name="step" :step="step" :index="index">{{ step.content }}</slot>
        </Content>
        <CompletedContent v-if="$slots.completed"><slot name="completed" /></CompletedContent>
        <Actions>
            <PrevTrigger>Back</PrevTrigger>
            <NextTrigger class="palette-neutral">Next</NextTrigger>
        </Actions>
    </Root>
</template>
