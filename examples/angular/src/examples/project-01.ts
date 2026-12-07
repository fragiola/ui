import { Component } from "@angular/core";
import { Project01 } from "#/components/blocks/project-01/project-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-project-01",
    imports: [Project01],
    host: { class: "contents" },
    template: `<div fuiProject01></div>`,
})
export default class Project01Demo {}
