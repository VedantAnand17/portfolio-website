import { useSyncExternalStore } from "react";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export type ThemePreference = "system" | "light" | "dark";

/** What the visitor chose. The root element keeps it when storage is off. */
function currentPreference(): ThemePreference {
  let saved: string | null | undefined;
  try {
    saved = localStorage.getItem("theme");
  } catch {
    saved = document.documentElement.dataset.themePreference;
  }
  return saved === "light" || saved === "dark" ? saved : "system";
}

function applyPreference(preference: ThemePreference) {
  const dark =
    preference === "system"
      ? matchMedia(DARK_QUERY).matches
      : preference === "dark";
  document.documentElement.dataset.themePreference = preference;
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function subscribe(listener: () => void) {
  const sync = () => {
    applyPreference(currentPreference());
    listener();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === "theme" || event.key === null) {
      sync();
    }
  };
  const system = matchMedia(DARK_QUERY);
  window.addEventListener("portfolio-theme", listener);
  window.addEventListener("storage", onStorage);
  system.addEventListener("change", sync);
  applyPreference(currentPreference());
  return () => {
    window.removeEventListener("portfolio-theme", listener);
    window.removeEventListener("storage", onStorage);
    system.removeEventListener("change", sync);
  };
}
function snapshot() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => "light");
  const preference = useSyncExternalStore(
    subscribe,
    currentPreference,
    () => "system" as const
  );
  return {
    preference,
    theme,
    setTheme(value: ThemePreference) {
      applyPreference(value);
      try {
        if (value === "system") {
          localStorage.removeItem("theme");
        } else {
          localStorage.setItem("theme", value);
        }
      } catch {
        /* Storage can be disabled. */
      }
      window.dispatchEvent(new Event("portfolio-theme"));
    },
  };
}
