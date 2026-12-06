// `--shard <n>/<N>` for check:embeds (Playwright's spelling, 1-based): CI
// spreads the examples of a base over N jobs. Round-robin over the manifest's
// order, so every example lands in exactly one shard, heavy neighbours
// (a group of overlays, the blocks) are dealt across the shards, and no stored
// timings are needed.

export type Shard = { index: number; total: number };

export function parseShard(value: string | undefined): Shard | undefined {
    if (value === undefined) return undefined;
    const match = /^(\d+)\/(\d+)$/.exec(value.trim());
    const index = Number(match?.[1]);
    const total = Number(match?.[2]);
    if (!match || total < 1 || index < 1 || index > total) {
        throw new Error(
            `--shard ${value}: expected <n>/<N> with 1 ≤ n ≤ N, e.g. 2/5`,
        );
    }
    return { index, total };
}

export function inShard<T>(items: readonly T[], shard?: Shard): T[] {
    if (!shard) return [...items];
    return items.filter((_, i) => i % shard.total === shard.index - 1);
}
