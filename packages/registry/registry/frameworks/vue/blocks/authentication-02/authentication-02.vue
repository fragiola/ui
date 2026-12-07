<script setup lang="ts">
import { CommandIcon } from "@lucide/vue";
import { type HTMLAttributes, useId } from "vue";
import { Text } from "#/atoms/text";
import CoverPanel from "#/blocks/authentication-02/components/cover-panel.vue";
import SignInForm from "#/blocks/authentication-02/components/sign-in-form.vue";
import { cn } from "#/lib/cn";
import { FeaturedIcon } from "#/ui/featured-icon";
import { Link } from "#/ui/link";
import { Toast } from "#/ui/toast";

// Authentication 02 — a split sign-in: the form on the floor beside a
// cover panel tinted with palette-blue. From `md` the two share the width;
// below it the cover is hidden and the form takes the one column. Mount it
// in the app's sign-in route; it fills the height it is given.
//
// The one prop is `class`, the palette channel of the floor
// (`palette-surface-blue`); the cover's palette is its own class.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const titleId = useId();
</script>

<template>
    <Toast.Provider>
        <div
            :class="
                cn(
                    'palette-surface grid min-h-full w-full bg-palette-base text-palette-contrast md:grid-cols-2',
                    props.class,
                )
            "
        >
            <div class="flex flex-col gap-10 p-6 md:p-10">
                <p class="flex items-center gap-2 font-semibold">
                    <FeaturedIcon class="size-8">
                        <CommandIcon class="size-icon" />
                    </FeaturedIcon>
                    Acme
                </p>
                <div class="flex flex-1 items-center justify-center">
                    <div class="flex w-full max-w-sm flex-col gap-6">
                        <div class="flex flex-col gap-1.5">
                            <Text.Heading :id="titleId">Welcome back</Text.Heading>
                            <p class="text-sm text-palette-accent/85">Sign in with your work email.</p>
                        </div>
                        <SignInForm :labelled-by="titleId" />
                        <p class="text-center text-sm text-palette-accent/85">
                            New to Acme? <Link href="#sign-up">Create an account</Link>
                        </p>
                    </div>
                </div>
            </div>
            <CoverPanel />
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
