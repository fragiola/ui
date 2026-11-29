"use client";

import { Text } from "#/atoms/text";
import type { Page } from "#/blocks/application-shell-01/data";
import { foundation } from "#/families/foundation";

// A page's title and description. The title is the page's `h1`, focusable
// from script (`tabIndex={-1}`): the shell moves the focus to it when
// another page is chosen, so the keyboard lands on the news.
export function PageHeading({ page }: { page: Page }) {
    return (
        <div className="flex flex-col gap-1">
            <Text.Heading tabIndex={-1} className="outline-none">
                {page.title}
            </Text.Heading>
            <p className="text-sm text-palette-accent/85">{page.description}</p>
        </div>
    );
}

// Where a page's content goes: its heading and empty panels in the shape of
// a page. Replace it with the app's route.
export function PagePlaceholder({ page }: { page: Page }) {
    return (
        <>
            <PageHeading page={page} />
            <div className="grid gap-4 @xl:grid-cols-3">
                <div className={foundation.panel({ class: "aspect-video" })} />
                <div className={foundation.panel({ class: "aspect-video" })} />
                <div className={foundation.panel({ class: "aspect-video" })} />
            </div>
            <div className={foundation.panel({ class: "min-h-64 flex-1" })} />
        </>
    );
}
