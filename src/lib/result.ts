export type Result<T> = { ok: true; data: T } | { ok: false; reason: "missing" | "busy" | "down" };

/** A failure is only remembered for a minute, then tried again. */
export const RETRY_SOON = { stale: 60, revalidate: 60, expire: 3600 };

export async function getJson<T>(url: string): Promise<Result<T>> {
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
