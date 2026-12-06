import { describe, expect, it } from "vitest";
import { inShard, parseShard } from "../scripts/shard.ts";

describe("check:embeds shards", () => {
    const items = Array.from({ length: 23 }, (_, i) => `example-${i}`);

    it("deals every item to exactly one shard", () => {
        for (const total of [1, 2, 5, 6, 30]) {
            const dealt = Array.from({ length: total }, (_, i) =>
                inShard(items, { index: i + 1, total }),
            );
            expect(dealt.flat().sort()).toEqual([...items].sort());
            expect(new Set(dealt.flat()).size).toBe(items.length);
        }
    });

    it("keeps the manifest's order inside a shard, round-robin", () => {
        expect(inShard(items, { index: 2, total: 5 })).toEqual([
            "example-1",
            "example-6",
            "example-11",
            "example-16",
            "example-21",
        ]);
    });

    it("selects everything without a shard", () => {
        expect(inShard(items, undefined)).toEqual(items);
        expect(parseShard(undefined)).toBeUndefined();
    });

    it("parses n/N and refuses anything else", () => {
        expect(parseShard("3/5")).toEqual({ index: 3, total: 5 });
        for (const bad of ["0/5", "6/5", "1/0", "abc", "2", "2/5/1", "-1/5"])
            expect(() => parseShard(bad)).toThrow(/--shard/);
    });
});
