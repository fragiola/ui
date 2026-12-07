import { Component } from "@angular/core";
import { ApplicationShell04 } from "#/components/blocks/application-shell-04/application-shell-04";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-application-shell-04",
    imports: [ApplicationShell04],
    host: { class: "contents" },
    template: `<div fuiApplicationShell04></div>`,
})
export default class ApplicationShell04Demo {}
