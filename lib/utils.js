/** Run an async mapper with bounded concurrency while preserving input order. */
export async function mapConcurrent(items, limit, worker) {
    const results = new Array(items.length);
    let nextIndex = 0;
    async function run() {
        while (nextIndex < items.length) {
            const idx = nextIndex++;
            results[idx] = await worker(items[idx]);
        }
    }
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
    return results;
}
/** Return true for expected filesystem path-absence errors (`ENOENT` / `ENOTDIR`). */
export function isAbsentError(error) {
    const code = error?.code;
    return code === 'ENOENT' || code === 'ENOTDIR';
}
