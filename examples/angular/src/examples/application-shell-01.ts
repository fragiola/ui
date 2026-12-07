import { Component } from "@angular/core";
import { ApplicationShell01 } from "#/components/blocks/application-shell-01/application-shell-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-application-shell-01",
    imports: [ApplicationShell01],
    host: { class: "contents" },
    template: `<div fuiApplicationShell01></div>`,
})
export default class ApplicationShell01Demo {}
