<script setup lang="ts">
import { type SectionId, SECTIONS } from "#/blocks/settings-01/components/sections";
import { menu } from "#/families/menu";

// The sections, the one in view marked current. A press scrolls to its
// section (`select`). A column beside the sections from 48rem, a row that
// wraps above them below.
const props = defineProps<{ current: SectionId }>();
const emit = defineEmits<{ select: [id: SectionId] }>();
</script>

<template>
    <nav aria-label="Settings sections">
        <ul class="flex flex-wrap gap-1 @3xl:flex-col @3xl:gap-0.5">
            <li v-for="section in SECTIONS" :key="section.id">
                <!-- The registry's navigation row; as wide as its label while the sections are a wrapping row. -->
                <button
                    type="button"
                    :aria-current="section.id === props.current || undefined"
                    :class="menu.navItem({ class: 'w-auto @3xl:w-full' })"
                    @click="emit('select', section.id)"
                >
                    <component :is="section.icon" aria-hidden="true" />{{ section.label }}
                </button>
            </li>
        </ul>
    </nav>
</template>
