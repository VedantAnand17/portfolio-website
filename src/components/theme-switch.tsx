"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { useTheme } from "@/lib/theme";

const options = [
  { value: "system", label: "System", icon: MonitorIcon },
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
] as const;

export default function ThemeSwitch() {
  const { preference, setTheme } = useTheme();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  return (
    <fieldset
      disabled={!hydrated}
      className="flex rounded-xl border p-1"
      aria-label="Theme"
    >
      {options.map(({ value, label, icon: Icon }) => (
        <label
          key={value}
          className="has-checked:bg-foreground/8 has-checked:text-foreground hover:text-foreground has-focus-visible:outline-ring flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 transition-colors has-focus-visible:outline-2"
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={preference === value}
            onChange={() => setTheme(value)}
            className="sr-only"
          />
          <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
