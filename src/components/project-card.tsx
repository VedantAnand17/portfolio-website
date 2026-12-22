import Markdown from "react-markdown";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";

function actionLabel(type: string, title: string) {
  if (type === "Website") {
    return `Visit ${title}`;
  }
  if (type === "Source") {
    return `Source for ${title}`;
  }
  return `${type} for ${title}`;
}

interface Props {
  title: string;
  href?: string;
  description: string;
  dates: string;
  tags: readonly string[];
  image?: string;
  imageSrcSet?: string;
  imageSizes: string;
  links?: readonly {
    icon?: React.ReactNode;
    type: string;
    label?: string;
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
  links,
}: Props) {
  return (
    <Card className="has-[>a:focus-visible]:outline-ring flex h-full flex-col overflow-hidden rounded-xl border has-[>a:focus-visible]:outline-2 has-[>a:focus-visible]:outline-offset-2">
      <a
        href={href || links?.[0]?.href || "/#projects"}
        aria-label={`View ${title}`}
        className="bg-muted relative block aspect-video cursor-pointer overflow-hidden rounded-t-[11px] focus-visible:outline-none"
      >
        {image && (
          <img
            src={image}
            srcSet={imageSrcSet}
            alt={`${title} preview`}
            width={600}
            height={338}
            className="absolute inset-0 size-full object-contain object-center"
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
                aria-label={actionLabel(link.type, title)}
                title={link.label ? link.type : undefined}
                className={buttonVariants({
                  variant: "secondary",
                  className: "min-h-11 gap-2 px-3",
                })}
                key={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.icon && <span aria-hidden="true">{link.icon}</span>}
                {link.label ?? link.type}
              </a>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
