/** Run an async mapper with bounded concurrency while preserving input order. */
export declare function mapConcurrent<T, R>(items: readonly T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]>;
/** Return true for expected filesystem path-absence errors (`ENOENT` / `ENOTDIR`). */
export declare function isAbsentError(error: unknown): boolean;
