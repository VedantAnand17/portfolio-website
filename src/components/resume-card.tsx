import { Badge } from "@/components/ui/badge";

interface ResumeCardProps {
  logo: string;
  title: string;
  subtitle: string;
  href?: string;
  badges?: readonly string[];
  period: string;
  description?: string;
  source?: { title: string; href: string };
}

export function ResumeCard({
  logo,
  title,
  subtitle,
  href,
  badges,
  period,
  description,
  source,
}: ResumeCardProps) {
  return (
    <div className="flex gap-4">
      <img
        src={logo}
        alt=""
        width={48}
        height={48}
        loading="lazy"
        className="size-12 shrink-0 rounded-full border object-contain"
      />
      <div className="min-w-0 flex-1 space-y-1 py-1">
        <div className="grid items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-2">
            <h3 className="text-sm leading-snug font-semibold">
              {href && href !== "#" ? (
                <a
                  className="-my-2 inline-block py-2 hover:underline"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {title}
                </a>
              ) : (
                title
              )}
            </h3>
            {badges?.map((badge) => (
              <Badge key={badge}>{badge}</Badge>
            ))}
          </div>
          <p className="text-muted-foreground text-xs tabular-nums">{period}</p>
        </div>
        <p className="text-sm">{subtitle}</p>
        {description && (
          <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
            {description}
          </p>
        )}
        {source && (
          <a
            href={source.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex min-h-11 items-center text-sm underline underline-offset-4"
          >
            {source.title}
          </a>
        )}
      </div>
    </div>
  );
}
