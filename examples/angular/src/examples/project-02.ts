import { Component } from "@angular/core";
import { Project02 } from "#/components/blocks/project-02/project-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-project-02",
    imports: [Project02],
    host: { class: "contents" },
    template: `<div fuiProject02></div>`,
})
export default class Project02Demo {}
