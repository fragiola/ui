<script setup lang="ts">
import { Form as FormPrimitive } from "@fragiola/primitives-vue/form";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Form — a native `<form>` whose Fields validate together. `validation-mode`,
// `errors` (a server's answer, keyed by a Field's `name`) and the submit
// listener fall through to Fragiola Primitives' Form. The Fields show the
// errors (data-invalid → palette-danger); the form only lays them out.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FormPrimitive data-slot="form" :as="props.as" :class="cn('flex w-full flex-col gap-4', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FormPrimitive>
</template>
