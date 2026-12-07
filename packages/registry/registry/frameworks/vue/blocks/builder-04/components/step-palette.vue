<script setup lang="ts">
import { SearchXIcon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, ref, useId, useTemplateRef } from "vue";
import { iconOf, STEP_DRAG_TYPE } from "#/blocks/builder-04/components/step-format";
import StepIcon from "#/blocks/builder-04/components/step-icon.vue";
import { KIND_ORDER, KINDS, STEP_TEMPLATES, type StepTemplate } from "#/blocks/builder-04/data";
import { foundation } from "#/families/foundation";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { Kbd } from "#/ui/kbd";
import { SearchField } from "#/ui/search-field";

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    "flex w-full cursor-grab items-center gap-3 rounded-md px-2 py-1.5 text-start text-sm transition-colors duration-150 active:cursor-grabbing",
);

// The steps to add, by kind, with a search over their names, what they do
// and their kind. Each is a button: a press (or Enter) adds the step in the
// middle of the canvas's view, and a drag drops it where it is let go.
// React's `onAdd` is the `add` event; its `searchRef` is `focusSearch()`,
// exposed.
const emit = defineEmits<{ add: [template: StepTemplate] }>();

const titleId = useId();
const hintId = useId();
const searched = ref("");
const shown = computed(() => {
    const query = searched.value;
    const words = query.trim().toLowerCase();
    return STEP_TEMPLATES.filter((template) =>
        `${template.title} ${template.description} ${KINDS[template.kind].title}`.toLowerCase().includes(words),
    );
});
const groups = computed(() =>
    KIND_ORDER.map((kind) => ({ kind, templates: shown.value.filter((t) => t.kind === kind) })).filter(
        (group) => group.templates.length > 0,
    ),
);

const search = useTemplateRef<ComponentPublicInstance>("search");
defineExpose({
    focusSearch: () => (search.value?.$el as HTMLInputElement | undefined)?.focus(),
});

const dragStart = (event: DragEvent, template: StepTemplate) => {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData(STEP_DRAG_TYPE, template.id);
    event.dataTransfer.effectAllowed = "copy";
};
</script>

<template>
    <aside :aria-labelledby="titleId" class="flex flex-col gap-3 p-4">
        <h2 :id="titleId" class="text-sm font-medium">Steps</h2>
        <Field.Row>
            <SearchField.Root v-model:value="searched">
                <SearchField.Icon />
                <SearchField.Input ref="search" aria-label="Search steps" placeholder="Search steps…" />
                <SearchField.ClearButton aria-label="Clear search" />
            </SearchField.Root>
        </Field.Row>
        <Empty.Root v-if="shown.length === 0">
            <Empty.Header>
                <Empty.Icon>
                    <SearchXIcon aria-hidden="true" />
                </Empty.Icon>
                <Empty.Title>No step matches</Empty.Title>
                <Empty.Description>Try a trigger, an action, a condition or a delay.</Empty.Description>
            </Empty.Header>
        </Empty.Root>
        <template v-else>
            <section v-for="group in groups" :key="group.kind" :aria-labelledby="`${titleId}-${group.kind}`" class="flex flex-col gap-1">
                <h3 :id="`${titleId}-${group.kind}`" :class="menu.label()">{{ KINDS[group.kind].group }}</h3>
                <ul class="flex flex-col gap-0.5">
                    <li v-for="template in group.templates" :key="template.id">
                        <button
                            type="button"
                            draggable="true"
                            :aria-describedby="hintId"
                            :class="item"
                            @click="emit('add', template)"
                            @dragstart="dragStart($event, template)"
                        >
                            <StepIcon :kind="template.kind" :icon="iconOf(template)" />
                            <span class="flex min-w-0 flex-col">
                                <span class="font-medium">{{ template.title }}</span>
                                <span class="text-xs text-palette-accent/85">{{ template.description }}</span>
                            </span>
                        </button>
                    </li>
                </ul>
            </section>
        </template>
        <p :id="hintId" class="text-xs text-palette-accent/85">
            Press a step to add it to the canvas, or drag it into place. On the canvas, <Kbd>Tab</Kbd> walks the steps, the arrows move one and <Kbd>Delete</Kbd> removes it; <Kbd>Enter</Kbd> on a handle starts a connection.
        </p>
    </aside>
</template>
