import { Component } from "@angular/core";
import { ApplicationShell03 } from "#/components/blocks/application-shell-03/application-shell-03";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-application-shell-03",
    imports: [ApplicationShell03],
    host: { class: "contents" },
    template: `<div fuiApplicationShell03></div>`,
})
export default class ApplicationShell03Demo {}
