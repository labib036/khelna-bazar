import { cache } from "react";
import * as nextCache from "next/cache";

/**
 * Combines per-request React.cache() deduplication with cross-request
 * Next.js Data Cache (unstable_cache) while remaining safe in Vitest/CLI contexts.
 */
export function cachedData<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: { tags: string[]; revalidate?: number }
): (...args: TArgs) => Promise<TResult> {
  if (process.env.VITEST) {
    return fn;
  }

  const deduped = cache(fn);
  if (typeof nextCache.unstable_cache !== "function") {
    return deduped;
  }

  const tagged = nextCache.unstable_cache(deduped, keyParts, options);
  return cache(tagged);
}

/**
 * Safely invalidates a Next.js cache tag on data mutations.
 */
export function invalidateCacheTag(tag: string): void {
  if (process.env.VITEST) return;
  try {
    if (typeof nextCache.updateTag === "function") {
      nextCache.updateTag(tag);
    } else if (typeof nextCache.revalidateTag === "function") {
      nextCache.revalidateTag(tag, "max");
    }
  } catch {
    // Ignore outside Next.js request lifecycle (e.g. CLI scripts)
  }
}
