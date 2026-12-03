export interface Preferences {
  favorites: string[];
  read: string[];
}
const key = "ricc:preferences:v1";
export function loadPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "{}");
    const strings = (items: unknown) =>
      Array.isArray(items)
        ? items
            .filter((item): item is string => typeof item === "string")
            .slice(0, 10000)
        : [];
    return { favorites: strings(value.favorites), read: strings(value.read) };
  } catch {
    return { favorites: [], read: [] };
  }
}
export function savePreferences(value: Preferences) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private browsing can disable storage. */
  }
}
