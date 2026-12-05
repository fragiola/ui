"use client";

import {
    BusinessHours as BusinessHoursPrimitive,
    type BusinessHoursProps,
} from "@fragiola/calendar-react/constraints";
import { schedule } from "#/families/schedule";
import { withClass } from "../parts";

// The constraints feature's part (`@fragiola/calendar-react/constraints`): a
// day's business hours in its Column. Only this file imports the entry. The
// days and slots within business hours carry `data-business-hours`, which
// the `schedule` family reads (the others are dimmed), and a target the
// constraints refuse shows no DragPreview.

// A day's business hours: the opening and the closing time as dashed `line`
// rules across the column.
function BusinessHours({ className, ...props }: BusinessHoursProps) {
    return (
        <BusinessHoursPrimitive
            data-slot="event-calendar-business-hours"
            className={withClass(schedule.businessHours(), className)}
            {...props}
        />
    );
}

export { BusinessHours };
