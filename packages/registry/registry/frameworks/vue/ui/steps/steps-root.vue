<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { PrimitivesDirection } from "#/lib/primitives-backed";

// Root — `count`, `v-model:step`, `default-step`, `linear`, `is-step-valid`
// and `orientation` fall through to Fragiola Primitives' Steps.Root (past
// PrimitivesDirection, which renders no element).
defineOptions({ inheritAttrs: false });
const props = defineProps<{ count: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PrimitivesDirection>
        <StepsPrimitive.Root data-slot="steps" :count="props.count" v-bind="$attrs" :class="cn('flex flex-col gap-6', props.class)">
            <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
        </StepsPrimitive.Root>
    </PrimitivesDirection>
</template>
