export type Params = Record<string, string | string[] | undefined>;

export function one(params: Params, key: string) {
  const v = params[key];
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

export function link(path: string, query: Record<string, string | number | false | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? `${path}?${s}` : path;
}
