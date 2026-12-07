import { Component } from "@angular/core";
import { Authentication04 } from "#/components/blocks/authentication-04/authentication-04";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-authentication-04",
    imports: [Authentication04],
    host: { class: "contents" },
    template: `<div fuiAuthentication04></div>`,
})
export default class Authentication04Demo {}
