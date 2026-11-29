"use client";

import { AppShell } from "#/blocks/application-shell-01/components/app-shell";
import { PagePlaceholder } from "#/blocks/application-shell-01/components/page-placeholder";

// Application Shell 01 — a sidebar that collapses to icons (its trigger,
// the rail or Ctrl/⌘+B), a header with the breadcrumb of the current page,
// the user menu at the foot of the column, and a drawer in its place on a
// narrow page. Choosing a page updates the breadcrumb and the title, which
// takes the focus. Mount it around the app's routes: `AppShell` takes the
// page to draw as a function of the current one.
//
// The one prop is `className`, the palette channel of the page beside the
// sidebar (`palette-surface-blue`).
export function ApplicationShell01({ className }: { className?: string }) {
    return (
        <AppShell className={className}>
            {(page) => <PagePlaceholder page={page} />}
        </AppShell>
    );
}
