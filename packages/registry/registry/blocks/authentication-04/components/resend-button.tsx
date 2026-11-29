"use client";

import { useEffect, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { RESEND_SECONDS } from "#/blocks/authentication-04/data";

// Another code, once the countdown has run out: the button stays disabled
// and says how long is left, then sends a code and starts again. The
// countdown is not a live region: a second-by-second announcement would
// drown everything else; the button's name says it when it is reached.
// Remount it (a new `key`) to start the countdown over.
export function ResendButton({ onResend }: { onResend: () => void }) {
    const [left, setLeft] = useState(RESEND_SECONDS);
    useEffect(() => {
        if (left === 0) return;
        const timer = setTimeout(() => setLeft(left - 1), 1000);
        return () => clearTimeout(timer);
    }, [left]);
    const clock = `0:${String(left).padStart(2, "0")}`;
    return (
        <Clickable.Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={left > 0}
            onClick={() => {
                onResend();
                setLeft(RESEND_SECONDS);
            }}
        >
            {left > 0 ? (
                <span className="tabular-nums">Resend code in {clock}</span>
            ) : (
                "Resend code"
            )}
        </Clickable.Button>
    );
}
