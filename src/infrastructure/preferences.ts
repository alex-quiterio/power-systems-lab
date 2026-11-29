/** Per-viewer conveniences in browser storage. Every access may throw (private windows, blocked storage). */
export const preferences = {
  get(key: string): string | null {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      /* storage unavailable: keep going without it */
    }
  },
};
