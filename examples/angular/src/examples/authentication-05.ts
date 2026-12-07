import { Component } from "@angular/core";
import { Authentication05 } from "#/components/blocks/authentication-05/authentication-05";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-authentication-05",
    imports: [Authentication05],
    host: { class: "contents" },
    template: `<div fuiAuthentication05></div>`,
})
export default class Authentication05Demo {}
