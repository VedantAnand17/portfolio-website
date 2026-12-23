import Markdown from "react-markdown";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  href: string;
  description: string;
  dates: string;
  tags: readonly string[];
  image?: string;
  imageSrcSet?: string;
  imageSizes: string;
  /** The hue of the soft backdrop behind the screenshot. */
  hue: number;
  /** Shows the screenshot above the text at every width. */
  featured?: boolean;
  links?: readonly {
    icon?: React.ReactNode;
    type: string;
    href: string;
  }[];
}

export function ProjectCard({
  title,
  href,
  description,
  dates,
  tags,
  image,
  imageSrcSet,
  imageSizes,
  hue,
  featured,
  links,
}: Props) {
  return (
    <Card
      className={cn(
        "has-[>a:focus-visible]:outline-ring flex flex-col overflow-hidden rounded-xl border has-[>a:focus-visible]:outline-2 has-[>a:focus-visible]:outline-offset-2",
        !featured && "sm:flex-row"
      )}
    >
      <a
        href={href}
        aria-label={`View ${title}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "project-stage flex cursor-pointer items-center p-4 focus-visible:outline-none",
          featured ? "sm:p-8" : "sm:w-64 sm:shrink-0"
        )}
        style={{ "--stage-hue": hue } as React.CSSProperties}
      >
        {image && (
          <img
            src={image}
            srcSet={imageSrcSet}
            alt={`${title} preview`}
            width={600}
            height={338}
            className="aspect-video w-full rounded-md object-cover object-center shadow-lg"
            sizes={imageSizes}
            loading="lazy"
          />
        )}
      </a>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1.5">
          <CardTitle className="text-base leading-snug">{title}</CardTitle>
          <p className="text-muted-foreground text-sm tabular-nums">{dates}</p>
          <div className="text-muted-foreground text-sm leading-relaxed text-pretty">
            <Markdown>{description}</Markdown>
          </div>
        </div>
        {tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Badge
                className="text-muted-foreground px-1.5 font-normal"
                key={tag}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
        {links && links.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {links.map((link) => (
              <a
                href={link.href}
                aria-label={`${link.type} for ${title}`}
                className={buttonVariants({
                  variant: "secondary",
                  className: "min-h-11 gap-2 px-3",
                })}
                key={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.icon && <span aria-hidden="true">{link.icon}</span>}
                {link.type}
              </a>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
