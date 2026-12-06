<script setup lang="ts">
import { NavigationMenu } from "#/components/ui/navigation-menu";

// A product site's top navigation in the default look: the menu carries no
// palette class, so its triggers, links and popup read their roles from the
// floor. The popup morphs, its viewport resizing between the items; the last
// item is a plain link.
const PRODUCT = [
    { title: "Analytics", text: "Dashboards for every team." },
    { title: "Automations", text: "Run workflows on a schedule." },
    { title: "Integrations", text: "Connect the tools you use." },
    { title: "Security", text: "SSO, audit logs and roles." },
];
const RESOURCES = [
    { title: "Documentation", text: "Guides and API reference." },
    { title: "Changelog", text: "What shipped this month." },
];
</script>

<template>
    <div class="palette-surface flex flex-col gap-6 bg-palette-base text-palette-contrast">
        <NavigationMenu.Root>
            <NavigationMenu.List>
                <NavigationMenu.Item>
                    <NavigationMenu.Trigger>Product</NavigationMenu.Trigger>
                    <NavigationMenu.Content>
                        <ul class="grid grid-cols-2 gap-2 p-1">
                            <li v-for="link in PRODUCT" :key="link.title">
                                <NavigationMenu.Link href="#">{{ link.title }}</NavigationMenu.Link>
                                <p class="text-xs text-palette-accent/85">{{ link.text }}</p>
                            </li>
                        </ul>
                    </NavigationMenu.Content>
                </NavigationMenu.Item>

                <NavigationMenu.Item>
                    <NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
                    <NavigationMenu.Content>
                        <ul class="grid grid-cols-1 gap-2 p-1">
                            <li v-for="link in RESOURCES" :key="link.title">
                                <NavigationMenu.Link href="#">{{ link.title }}</NavigationMenu.Link>
                                <p class="text-xs text-palette-accent/85">{{ link.text }}</p>
                            </li>
                        </ul>
                    </NavigationMenu.Content>
                </NavigationMenu.Item>

                <NavigationMenu.Item>
                    <NavigationMenu.Link href="#">Pricing</NavigationMenu.Link>
                </NavigationMenu.Item>
            </NavigationMenu.List>

            <NavigationMenu.Portal>
                <NavigationMenu.Positioner side="bottom" align="start">
                    <NavigationMenu.Popup>
                        <NavigationMenu.Viewport />
                        <NavigationMenu.Arrow />
                    </NavigationMenu.Popup>
                </NavigationMenu.Positioner>
            </NavigationMenu.Portal>
        </NavigationMenu.Root>
    </div>
</template>
