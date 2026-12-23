export type Result<T> = { ok: true; data: T } | { ok: false; reason: "missing" | "busy" | "down" };

/** A failure is only remembered for a minute, then tried again. */
export const RETRY_SOON = { stale: 60, revalidate: 60, expire: 3600 };

const lastGood = new Map<string, unknown>();
const KEEP = 100;

/**
 * Remembers the last good answer to each request, and gives that back when the
 * service is down or limiting us. A slightly old list beats an error message.
 */
export async function orLastGood<T>(key: string, load: () => Promise<Result<T>>): Promise<Result<T>> {
  const res = await load();
  if (res.ok) {
    lastGood.delete(key);
    lastGood.set(key, res.data);
    if (lastGood.size > KEEP) lastGood.delete(lastGood.keys().next().value!);
    return res;
  }
  if (res.reason === "missing" || !lastGood.has(key)) return res;
  return { ok: true, data: lastGood.get(key) as T };
}

export const getJson = <T>(url: string) => orLastGood<T>(url, () => fetchJson<T>(url));

async function fetchJson<T>(url: string): Promise<Result<T>> {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 404) return { ok: false, reason: "missing" };
    if (res.status === 429) return { ok: false, reason: "busy" };
    if (!res.ok) return { ok: false, reason: "down" };
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, reason: "down" };
  }
}
