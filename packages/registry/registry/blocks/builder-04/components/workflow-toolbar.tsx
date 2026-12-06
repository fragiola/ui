"use client";

import { NetworkIcon, PlayIcon, ShieldCheckIcon } from "lucide-react";
import { ExportDialog } from "#/blocks/builder-04/components/export-dialog";
import { Spinner } from "#/ui/spinner";
import { Toolbar } from "#/ui/toolbar";

// What the workflow can do as a whole: tidy its steps into columns (and fit
// the view to them), validate it, run it on the sample record, and export
// it. Narrower than its labels, the buttons show their icons and keep
// their names.
export function WorkflowToolbar({
    running,
    json,
    onTidy,
    onValidate,
    onRun,
}: {
    running: boolean;
    json: string;
    onTidy: () => void;
    onValidate: () => void;
    onRun: () => void;
}) {
    return (
        <Toolbar.Root aria-label="Workflow" className="shrink-0">
            <Toolbar.Button aria-label="Tidy up" onClick={onTidy}>
                <NetworkIcon aria-hidden="true" />
                <span className="hidden @2xl:inline">Tidy up</span>
            </Toolbar.Button>
            <Toolbar.Button aria-label="Validate" onClick={onValidate}>
                <ShieldCheckIcon aria-hidden="true" />
                <span className="hidden @2xl:inline">Validate</span>
            </Toolbar.Button>
            <Toolbar.Button
                aria-label={running ? "Running" : "Run"}
                disabled={running}
                onClick={onRun}
            >
                {running ? (
                    <Spinner aria-hidden />
                ) : (
                    <PlayIcon aria-hidden="true" />
                )}
                <span className="hidden @2xl:inline">
                    {running ? "Running…" : "Run"}
                </span>
            </Toolbar.Button>
            <Toolbar.Separator />
            <ExportDialog json={json} />
        </Toolbar.Root>
    );
}
