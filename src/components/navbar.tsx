"use client";

import {
  BriefcaseBusinessIcon,
  HomeIcon,
  NotebookIcon,
  SendIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Dock, DockIcon } from "@/components/magicui/dock";
import { ModeToggle } from "@/components/mode-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";

const items = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "Work", href: "/#projects", icon: BriefcaseBusinessIcon },
  { label: "Blog", href: "/blog", icon: NotebookIcon },
  { label: "Contact", href: "/#contact", icon: SendIcon },
];

export default function Navbar({ pathname }: { pathname: string }) {
  const [hash, setHash] = useState("");
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [pathname]);
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-3 bottom-4 z-30 mx-auto w-fit max-w-[calc(100%-1.5rem)]"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <Dock className="bg-background/90 shadow-[0_8px_24px_rgb(0_0_0/0.06)] backdrop-blur-lg dark:shadow-none">
        {items.map((item) => {
          const active =
            item.href === "/blog"
              ? pathname === "/blog" || pathname.startsWith("/blog/")
              : pathname === "/" && item.href === `/${hash}`;
          let current: "location" | "page" | undefined;
          if (active) {
            current = item.href.includes("#") ? "location" : "page";
          }
          return (
            <DockIcon key={item.href}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    aria-label={item.label}
                    href={item.href}
                    onClick={() =>
                      setHash(
                        item.href.split("#")[1]
                          ? `#${item.href.split("#")[1]}`
                          : ""
                      )
                    }
                    aria-current={current}
                    className={`pressable inline-flex size-full min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg ${active ? "bg-foreground/8 text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <item.icon
                      className="size-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                </TooltipTrigger>
                <TooltipContent>{item.label}</TooltipContent>
              </Tooltip>
            </DockIcon>
          );
        })}
        <span className="bg-border mx-1 hidden h-7 w-px sm:block" />
        {[
          DATA.contact.social.GitHub,
          DATA.contact.social.LinkedIn,
          DATA.contact.social.X,
        ].map((social) => (
          <DockIcon key={social.name} className="hidden sm:flex">
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href={social.url}
                  aria-label={`Visit ${social.name} profile`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable text-muted-foreground hover:bg-muted hover:text-foreground flex size-full min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg"
                >
                  <social.icon className="size-4" aria-hidden="true" />
                </a>
              </TooltipTrigger>
              <TooltipContent>{social.name}</TooltipContent>
            </Tooltip>
          </DockIcon>
        ))}
        <span className="bg-border mx-1 h-7 w-px" />
        <DockIcon>
          <Tooltip>
            <TooltipTrigger asChild>
              <ModeToggle className="text-muted-foreground hover:text-foreground size-full min-h-11 min-w-11 cursor-pointer rounded-lg" />
            </TooltipTrigger>
            <TooltipContent>Theme</TooltipContent>
          </Tooltip>
        </DockIcon>
      </Dock>
    </nav>
  );
}
