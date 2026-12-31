/**
 * Recursively strips any object property whose value is `undefined` so Cloud
 * Firestore writes never throw `Unsupported field value: undefined` (BUG-10).
 * Preserves null, booleans, numbers (including 0), empty strings, arrays, Date,
 * and Firestore FieldValue sentinels.
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function stripUndefined<T>(input: T): T {
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }

  if (isPlainObject(input)) {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input)) {
      if (val === undefined) continue;
      out[key] = stripUndefined(val);
    }
    return out as T;
  }

  return input;
}
