<script setup lang="ts">
import { Splitter } from "#/components/ui/splitter";

// A split view in one line: Splitter.Template.Simple puts a separator, with
// its grip, between the panels it is given. A panel that holds another
// Template.Simple nests it (a group's size is yours: the nested one takes
// `h-full`). Drag a rule, or Tab onto one and use the arrows, Home, End and
// Enter (collapse); double click resets a panel. Sizes, limits and
// collapsing are the panels' own props: "Inbox" collapses past its minimum,
// "Reply" collapses to nothing, also with Enter on the rule above it (the
// panel before, "Quarterly review", is not collapsible).
</script>

<template>
    <Splitter.Template.Simple class="h-full">
        <Splitter.Panel id="inbox" default-size="30%" min-size="20%" collapsible>
            <section aria-label="Inbox" class="flex flex-col gap-1 p-4">
                <h2 class="truncate font-medium">Inbox</h2>
                <p class="text-palette-accent/85">12 unread. Drag the rule beside me.</p>
            </section>
        </Splitter.Panel>
        <Splitter.Panel id="reading">
            <Splitter.Template.Simple orientation="vertical" class="h-full">
                <Splitter.Panel id="message" min-size="30%">
                    <section aria-label="Quarterly review" class="flex flex-col gap-1 p-4">
                        <h2 class="truncate font-medium">Quarterly review</h2>
                        <p class="text-palette-accent/85">The numbers are in. A nested group, stacked.</p>
                    </section>
                </Splitter.Panel>
                <Splitter.Panel id="reply" default-size="35%" min-size="20%" collapsible>
                    <section aria-label="Reply" class="flex flex-col gap-1 p-4">
                        <h2 class="truncate font-medium">Reply</h2>
                        <p class="text-palette-accent/85">Focus the rule above me and press Enter.</p>
                    </section>
                </Splitter.Panel>
            </Splitter.Template.Simple>
        </Splitter.Panel>
    </Splitter.Template.Simple>
</template>
