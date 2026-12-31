import { Clock } from "lucide-react";
import { getPath } from "@/utils/helper";
import type { ResourceHubResource } from "@/lib/cms/types";

export function ResourceBanner({
  resource,
  variant = "card",
}: {
  resource: ResourceHubResource;
  variant?: "card" | "spotlight" | "hero";
}) {
  const displayTitle = (resource.heroTitle || resource.title).split("\n");
  const isHero = variant === "hero";
  const isSpotlight = variant === "spotlight";

  return (
    <div
      className={`relative flex w-full items-center justify-between overflow-hidden ${
        isHero
          ? "min-h-[280px] rounded-2xl px-8 py-10 sm:min-h-[360px] sm:px-14 sm:py-14 lg:min-h-[400px]"
          : isSpotlight
            ? "aspect-[16/9] rounded-xl px-7 py-6 sm:px-9"
            : "aspect-[16/10] rounded-lg px-5 py-4"
      }`}
      style={{ backgroundColor: resource.accentColor || "#0A58F8" }}
    >
      {/* Subtle decorative rings on the right */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full border-white/25 ${
          isHero
            ? "right-[10%] top-[10%] h-[320px] w-[320px] border-[18px] sm:right-[9%] sm:h-[360px] sm:w-[360px]"
            : isSpotlight
              ? "right-[7%] top-[12%] h-[78%] w-[46%] border-[10px]"
              : "right-[5%] top-[14%] h-[74%] w-[46%] border-[6px]"
        }`}
      />

      {/* Left text column */}
      <div className={`relative z-10 max-w-[58%] text-white`}>
        <div
          className={`font-semibold leading-[1.15] tracking-tight ${
            isHero
              ? "text-2xl sm:text-4xl lg:text-[42px]"
              : isSpotlight
                ? "text-xl sm:text-[26px]"
                : "text-[14px] sm:text-[15px]"
          }`}
        >
          {displayTitle.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </div>

        {isHero && resource.subtitle && (
          <p className="mt-4 text-sm font-medium text-white/90 sm:text-lg">
            {resource.subtitle}
          </p>
        )}

        {isHero && resource.readingTime && (
          <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-white/90 sm:text-sm">
            <Clock className="h-4 w-4 shrink-0" />
            Reading time: {resource.readingTime}
          </p>
        )}
      </div>

      {/* Right circular/cropped image */}
      {resource.imageUrl && (
        <div
          className={`relative z-10 shrink-0 overflow-hidden rounded-full border-4 border-white/20 bg-white/10 shadow-xl ${
            isHero
              ? "h-40 w-40 sm:h-60 sm:w-60 lg:h-[290px] lg:w-[290px]"
              : isSpotlight
                ? "h-[68%] aspect-square"
                : "h-[66%] aspect-square border-2"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- CMS assets may be hosted outside Next Image domains. */}
          <img
            src={getPath(resource.imageUrl)}
            alt={resource.imageAlt || resource.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
