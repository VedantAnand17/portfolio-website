"use client";

import { useEffect, useRef, useState } from "react";

import { Icons } from "@/components/icons";
import { useTheme } from "@/lib/theme";
import { formatDate } from "@/lib/utils";

interface Post {
  id: string;
  url: string;
  date: string;
  title: string;
}
interface Widgets {
  createTweet: (
    id: string,
    target: HTMLElement,
    options: {
      theme: string;
      dnt: boolean;
      conversation: string;
      width: number;
    }
  ) => Promise<HTMLElement | undefined>;
}

export function XPosts({
  posts,
  name,
  avatar,
}: {
  posts: Post[];
  name: string;
  avatar: string;
}) {
  const { resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState<Set<string>>(new Set());
  useEffect(() => {
    const existing =
      document.querySelector<HTMLScriptElement>("#x-post-widgets");
    if ((window as Window & { twttr?: { widgets?: Widgets } }).twttr?.widgets) {
      setReady(true);
      return;
    }
    const script = existing ?? document.createElement("script");
    const ready = () => setReady(true);
    script.addEventListener("load", ready);
    const load = () => {
      if (!existing) {
        script.id = "x-post-widgets";
        script.src = "https://platform.twitter.com/widgets.js";
        script.async = true;
        document.body.append(script);
      }
    };
    if (document.readyState === "complete") {
      load();
    } else {
      window.addEventListener("load", load, { once: true });
    }
    return () => {
      script.removeEventListener("load", ready);
      window.removeEventListener("load", load);
    };
  }, []);
  const targets = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const widgets = (window as Window & { twttr?: { widgets?: Widgets } }).twttr
      ?.widgets;
    if (!ready || !widgets) {
      return;
    }
    setLoaded(new Set());
    const mounts = posts.map((post, index) => {
      const target = targets.current[index];
      if (!target) {
        return null;
      }
      const mount = document.createElement("div");
      target.replaceChildren(mount);
      widgets
        .createTweet(post.id, mount, {
          theme: resolvedTheme === "dark" ? "dark" : "light",
          dnt: true,
          conversation: "none",
          width: Math.min(550, target.clientWidth),
        })
        .then((widget) => {
          if (widget && mount.isConnected) {
            setLoaded((current) => new Set([...current, post.id]));
          }
        })
        .catch(() => mount.remove());
      return mount;
    });
    return () => {
      for (const mount of mounts) {
        mount?.remove();
      }
    };
  }, [posts, ready, resolvedTheme]);
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {posts.map((post, index) => (
        <li
          key={post.id}
          className={`min-w-0 rounded-xl ${loaded.has(post.id) ? "" : "bg-card border"}`}
        >
          <div hidden={loaded.has(post.id)} className="p-4">
            <div className="mb-3 flex items-center gap-3">
              <img
                src={avatar}
                alt=""
                width={40}
                height={40}
                loading="lazy"
                className="size-10 rounded-full"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{name}</p>
                <p className="text-muted-foreground text-xs">@vedantsx</p>
              </div>
              <Icons.x className="text-muted-foreground size-4" />
            </div>
            <p className="text-muted-foreground text-sm">{post.title}</p>
            <time
              dateTime={post.date}
              className="text-muted-foreground mt-2 block text-xs tabular-nums"
            >
              {formatDate(post.date)}
            </time>
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link mt-2 inline-flex min-h-11 cursor-pointer items-center text-sm underline underline-offset-4"
            >
              Read post on X
            </a>
          </div>
          <div
            ref={(element) => {
              targets.current[index] = element;
            }}
            className="min-w-0 [&_iframe]:max-w-full [&_iframe]:[color-scheme:normal]"
          />
        </li>
      ))}
    </ul>
  );
}
