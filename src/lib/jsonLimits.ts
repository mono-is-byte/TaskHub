/**
 * Bounds for user-supplied JSON blobs that are stored as-is (saved views).
 * Zod validates the outer shape only; without these checks a member could store
 * arbitrarily large or deeply nested config and grow the database (OWASP API4).
 */
export interface JsonLimits {
  /** Maximum serialized UTF-8 byte length. */
  maxBytes: number;
  maxDepth: number;
  maxArrayLength: number;
  /** Maximum entries per object. */
  maxKeys: number;
  /** Maximum total nodes visited. */
  maxNodes: number;
  maxStringLength: number;
}

export const SAVED_VIEW_CONFIG_LIMITS: JsonLimits = {
  maxBytes: 16 * 1024,
  maxDepth: 6,
  maxArrayLength: 200,
  maxKeys: 100,
  maxNodes: 2000,
  maxStringLength: 5000,
};

/** Returns a human-readable problem, or null when `value` is within limits. */
export function jsonLimitsViolation(value: unknown, limits: JsonLimits): string | null {
  let nodes = 0;
  function walk(v: unknown, depth: number): string | null {
    if (depth > limits.maxDepth) return "config is nested too deeply.";
    if (++nodes > limits.maxNodes) return "config has too many values.";
    if (typeof v === "string") {
      return v.length > limits.maxStringLength ? "config contains an over-long string." : null;
    }
    if (Array.isArray(v)) {
      if (v.length > limits.maxArrayLength) return "config contains an over-long list.";
      for (const item of v) {
        const bad = walk(item, depth + 1);
        if (bad) return bad;
      }
      return null;
    }
    if (v && typeof v === "object") {
      const entries = Object.entries(v as Record<string, unknown>);
      if (entries.length > limits.maxKeys) return "config has too many keys.";
      for (const [key, item] of entries) {
        if (key.length > 200) return "config contains an over-long key.";
        const bad = walk(item, depth + 1);
        if (bad) return bad;
      }
      return null;
    }
    return null;
  }
  const structural = walk(value, 0);
  if (structural) return structural;
  let text: string;
  try {
    text = JSON.stringify(value) ?? "";
  } catch {
    return "config must be JSON-serialisable.";
  }
  if (new TextEncoder().encode(text).length > limits.maxBytes) return "config is too large.";
  return null;
}
