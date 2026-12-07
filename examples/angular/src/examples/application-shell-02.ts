import { Component } from "@angular/core";
import { ApplicationShell02 } from "#/components/blocks/application-shell-02/application-shell-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-application-shell-02",
    imports: [ApplicationShell02],
    host: { class: "contents" },
    template: `<div fuiApplicationShell02></div>`,
})
export default class ApplicationShell02Demo {}
