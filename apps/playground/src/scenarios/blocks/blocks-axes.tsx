import type { ComponentType } from "react";
import { ApplicationShell01 } from "#/components/blocks/application-shell-01/application-shell-01";
import { ApplicationShell02 } from "#/components/blocks/application-shell-02/application-shell-02";
import { ApplicationShell03 } from "#/components/blocks/application-shell-03/application-shell-03";
import { ApplicationShell04 } from "#/components/blocks/application-shell-04/application-shell-04";
import { Authentication01 } from "#/components/blocks/authentication-01/authentication-01";
import { Authentication02 } from "#/components/blocks/authentication-02/authentication-02";
import { Authentication03 } from "#/components/blocks/authentication-03/authentication-03";
import { Authentication04 } from "#/components/blocks/authentication-04/authentication-04";
import { Authentication05 } from "#/components/blocks/authentication-05/authentication-05";
import { Builder01 } from "#/components/blocks/builder-01/builder-01";
import { Builder02 } from "#/components/blocks/builder-02/builder-02";
import { Builder03 } from "#/components/blocks/builder-03/builder-03";
import { Builder04 } from "#/components/blocks/builder-04/builder-04";
import { Communication01 } from "#/components/blocks/communication-01/communication-01";
import { Communication02 } from "#/components/blocks/communication-02/communication-02";
import { Dashboard01 } from "#/components/blocks/dashboard-01/dashboard-01";
import { Dashboard02 } from "#/components/blocks/dashboard-02/dashboard-02";
import { Data01 } from "#/components/blocks/data-01/data-01";
import { Data02 } from "#/components/blocks/data-02/data-02";
import { Data03 } from "#/components/blocks/data-03/data-03";
import { Data04 } from "#/components/blocks/data-04/data-04";
import { Onboarding01 } from "#/components/blocks/onboarding-01/onboarding-01";
import { Project01 } from "#/components/blocks/project-01/project-01";
import { Project02 } from "#/components/blocks/project-02/project-02";
import { Scheduling01 } from "#/components/blocks/scheduling-01/scheduling-01";
import { Scheduling02 } from "#/components/blocks/scheduling-02/scheduling-02";
import { Settings01 } from "#/components/blocks/settings-01/settings-01";
import { Settings02 } from "#/components/blocks/settings-02/settings-02";

// Every block under each condition a reader's app can set: the default, a
// palette swap through the block's one prop (`className`, the palette
// channel: a surface-tier palette replaces the floor), right-to-left, and
// the density and radius axes at their ends, set on a frame. Dark mode is
// the toolbar's: a theme is set on <html>, never on a subtree. Each frame is
// a fixed box that scrolls, as a route would; Tab through one to check the
// order and the focus ring under each condition.
const BLOCKS: { name: string; Block: ComponentType<{ className?: string }> }[] =
    [
        { name: "authentication-01", Block: Authentication01 },
        { name: "authentication-02", Block: Authentication02 },
        { name: "authentication-03", Block: Authentication03 },
        { name: "authentication-04", Block: Authentication04 },
        { name: "authentication-05", Block: Authentication05 },
        { name: "application-shell-01", Block: ApplicationShell01 },
        { name: "application-shell-02", Block: ApplicationShell02 },
        { name: "application-shell-03", Block: ApplicationShell03 },
        { name: "application-shell-04", Block: ApplicationShell04 },
        { name: "dashboard-01", Block: Dashboard01 },
        { name: "dashboard-02", Block: Dashboard02 },
        { name: "builder-01", Block: Builder01 },
        { name: "builder-02", Block: Builder02 },
        { name: "builder-03", Block: Builder03 },
        { name: "builder-04", Block: Builder04 },
        { name: "data-01", Block: Data01 },
        { name: "data-02", Block: Data02 },
        { name: "data-03", Block: Data03 },
        { name: "data-04", Block: Data04 },
        { name: "project-01", Block: Project01 },
        { name: "project-02", Block: Project02 },
        { name: "communication-01", Block: Communication01 },
        { name: "communication-02", Block: Communication02 },
        { name: "settings-01", Block: Settings01 },
        { name: "settings-02", Block: Settings02 },
        { name: "onboarding-01", Block: Onboarding01 },
        { name: "scheduling-01", Block: Scheduling01 },
        { name: "scheduling-02", Block: Scheduling02 },
    ];

const FRAMES: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-surface-rose", className: "palette-surface-rose" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
];

export default function BlocksAxes() {
    return (
        <div className="flex w-[80rem] max-w-full flex-col gap-10">
            {BLOCKS.map(({ name, Block }) => (
                <section key={name} className="flex flex-col gap-3">
                    <h2 className="font-mono text-sm">{name}</h2>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {FRAMES.map(({ label, className, attrs }) => (
                            <figure
                                key={label}
                                className="flex flex-col gap-1"
                                {...attrs}
                            >
                                <figcaption className="text-xs text-palette-accent/85">
                                    {label}
                                </figcaption>
                                <div className="h-[36rem] overflow-auto rounded-lg border border-palette-line">
                                    <Block className={className} />
                                </div>
                            </figure>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
