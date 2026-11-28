/** Stable string hash for deterministic mock/simulation outputs. */
export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function pickByHash<T>(input: string, options: readonly T[]): T {
  return options[hashString(input) % options.length];
}

export function scoreByHash(input: string, min: number, max: number): number {
  const span = max - min;
  return min + (hashString(input) % (span + 1));
}
