"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export const ModeToggle = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button">
>(({ onClick, ...props }, ref) => {
  const { theme, setTheme } = useTheme();
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);

  return (
    <Button
      ref={ref}
      variant="ghost"
      type="button"
      size="icon"
      aria-label={
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      onClick={(e) => {
        setTheme(theme === "dark" ? "light" : "dark");
        onClick?.(e);
      }}
      {...props}
      // The pre-hydration button is inert but should not look dimmed.
      className={cn("disabled:opacity-100", props.className)}
      disabled={!hydrated || props.disabled}
    >
      <SunIcon className="size-4 dark:hidden" strokeWidth={1.5} />
      <MoonIcon className="hidden size-4 dark:block" strokeWidth={1.5} />
    </Button>
  );
});

ModeToggle.displayName = "ModeToggle";
