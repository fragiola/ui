<script setup lang="ts">
import { ChevronRightIcon } from "@lucide/vue";
import { Text } from "#/components/atoms/text";
import { Breadcrumb } from "#/components/ui/breadcrumb";

// A page header in the default look: the trail above the page's title. The
// links are secondary text and the current page reads in contrast; the
// breadcrumb carries no palette class and takes the floor's. Then a deep
// trail collapsed with an ellipsis, and a custom separator.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <header class="flex flex-col gap-2">
            <Breadcrumb.Root>
                <Breadcrumb.List>
                    <Breadcrumb.Item>
                        <Breadcrumb.Link href="#">Acme</Breadcrumb.Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator>
                        <ChevronRightIcon />
                    </Breadcrumb.Separator>
                    <Breadcrumb.Item>
                        <Breadcrumb.Link href="#">Settings</Breadcrumb.Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator>
                        <ChevronRightIcon />
                    </Breadcrumb.Separator>
                    <Breadcrumb.Item>
                        <Breadcrumb.Page>Billing</Breadcrumb.Page>
                    </Breadcrumb.Item>
                </Breadcrumb.List>
            </Breadcrumb.Root>
            <Text.Heading as="h2">Billing</Text.Heading>
        </header>

        <!-- the middle of a deep trail, collapsed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">collapsed</span>
            <Breadcrumb.Root>
                <Breadcrumb.List>
                    <Breadcrumb.Item>
                        <Breadcrumb.Link href="#">Acme</Breadcrumb.Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator>
                        <ChevronRightIcon />
                    </Breadcrumb.Separator>
                    <Breadcrumb.Item>
                        <Breadcrumb.Ellipsis />
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator>
                        <ChevronRightIcon />
                    </Breadcrumb.Separator>
                    <Breadcrumb.Item>
                        <Breadcrumb.Link href="#">Invoices</Breadcrumb.Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator>
                        <ChevronRightIcon />
                    </Breadcrumb.Separator>
                    <Breadcrumb.Item>
                        <Breadcrumb.Page>INV-2041</Breadcrumb.Page>
                    </Breadcrumb.Item>
                </Breadcrumb.List>
            </Breadcrumb.Root>
        </div>

        <!-- the separator is whatever you put in it -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">custom separator</span>
            <Breadcrumb.Root>
                <Breadcrumb.List>
                    <Breadcrumb.Item>
                        <Breadcrumb.Link href="#">Projects</Breadcrumb.Link>
                    </Breadcrumb.Item>
                    <Breadcrumb.Separator>
                        <span class="text-palette-accent/85">/</span>
                    </Breadcrumb.Separator>
                    <Breadcrumb.Item>
                        <Breadcrumb.Page>Website redesign</Breadcrumb.Page>
                    </Breadcrumb.Item>
                </Breadcrumb.List>
            </Breadcrumb.Root>
        </div>
    </div>
</template>
