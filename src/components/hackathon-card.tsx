import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  description: string;
  dates: string;
  location: string;
  image?: string;
  logoLightBg?: boolean;
  links?: readonly {
    icon: React.ReactNode;
    title: string;
    href: string;
  }[];
}

export function HackathonCard({
  title,
  description,
  dates,
  location,
  image,
  logoLightBg,
  links,
}: Props) {
  return (
    <li className="group relative pl-16">
      <div
        className={cn(
          "bg-background absolute top-2 left-0 size-12 overflow-hidden rounded-full border",
          logoLightBg && "dark:bg-white/95"
        )}
      >
        <img
          src={image}
          alt={`${title} hackathon logo and branding`}
          className="size-full object-cover object-center"
          width={48}
          height={48}
          loading="lazy"
        />
      </div>
      <div className="border-t border-dashed py-4 group-first:border-t-0">
        <div className="flex flex-col gap-1">
          {dates && (
            <time className="text-muted-foreground text-xs tabular-nums">
              {dates}
            </time>
          )}
          <h3 className="leading-snug font-semibold">{title}</h3>
          {location && (
            <p className="text-muted-foreground text-sm">{location}</p>
          )}
          {description && (
            <p className="text-muted-foreground text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {links && links.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {links.map((link) => (
              <a
                href={link.href}
                key={link.href}
                className={buttonVariants({
                  variant: "secondary",
                  className: "min-h-11 gap-2 px-3",
                })}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span aria-hidden="true">{link.icon}</span>
                {link.title}
              </a>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}
