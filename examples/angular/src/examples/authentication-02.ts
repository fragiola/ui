import { Component } from "@angular/core";
import { Authentication02 } from "#/components/blocks/authentication-02/authentication-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-authentication-02",
    imports: [Authentication02],
    host: { class: "contents" },
    template: `<div fuiAuthentication02></div>`,
})
export default class Authentication02Demo {}
