// Storage can be missing, for example in some private modes. Callers then keep working from memory.
export function readStorage(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to do: the value still lives in memory until the page reloads.
  }
}
