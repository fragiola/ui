<script setup lang="ts">
import { NetworkIcon, PlayIcon, ShieldCheckIcon } from "@lucide/vue";
import ExportDialog from "#/blocks/builder-04/components/export-dialog.vue";
import { Spinner } from "#/ui/spinner";
import { Toolbar } from "#/ui/toolbar";

// What the workflow can do as a whole: tidy its steps into columns (and fit
// the view to them), validate it, run it on the sample record, and export
// it. Narrower than its labels, the buttons show their icons and keep
// their names. React's `onTidy`, `onValidate` and `onRun` are the `tidy`,
// `validate` and `run` events.
const props = defineProps<{ running: boolean; json: string }>();
const emit = defineEmits<{ tidy: []; validate: []; run: [] }>();
</script>

<template>
    <Toolbar.Root aria-label="Workflow" class="shrink-0">
        <Toolbar.Button aria-label="Tidy up" @click="emit('tidy')">
            <NetworkIcon aria-hidden="true" />
            <span class="hidden @2xl:inline">Tidy up</span>
        </Toolbar.Button>
        <Toolbar.Button aria-label="Validate" @click="emit('validate')">
            <ShieldCheckIcon aria-hidden="true" />
            <span class="hidden @2xl:inline">Validate</span>
        </Toolbar.Button>
        <Toolbar.Button :aria-label="props.running ? 'Running' : 'Run'" :disabled="props.running" @click="emit('run')">
            <Spinner v-if="props.running" aria-hidden />
            <PlayIcon v-else aria-hidden="true" />
            <span class="hidden @2xl:inline">{{ props.running ? "Running…" : "Run" }}</span>
        </Toolbar.Button>
        <Toolbar.Separator />
        <ExportDialog :json="props.json" />
    </Toolbar.Root>
</template>
