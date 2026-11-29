import React from "react";
import { ChevronRight } from "lucide-react";

export interface ShowcaseCardProps {
  title: string;
  subtitle?: string;
  image: string;
  imageAlt?: string;
  fallbackImage?: string;
  onImageError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  imageHeightClass?: string;
  imagePositionClass?: string;
  imageElement?: React.ReactNode;
  href?: string;
  ariaLabel?: string;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  topRightNotch?: React.ReactNode;
  topLeftOverlay?: React.ReactNode;
  bottomLeftOverlay?: React.ReactNode;
  titleBadge?: React.ReactNode;
  meta?: React.ReactNode;
  footerLeft?: React.ReactNode;
  className?: string;
}

/**
 * Unified showcase card matching the layered rounded-3xl overlap UI:
 * top rounded-3xl image container overlapping a `-mt-6 pt-8 rounded-b-3xl` surface body.
 */
export const ShowcaseCard: React.FC<ShowcaseCardProps> = ({
  title,
  subtitle,
  image,
  imageAlt,
  fallbackImage = "/images/placeholder.svg",
  onImageError,
  imageHeightClass = "aspect-[290/260]",
  imagePositionClass = "",
  imageElement,
  href,
  ariaLabel,
  actionLabel = "Learn More",
  actionIcon,
  topRightNotch,
  topLeftOverlay,
  bottomLeftOverlay,
  titleBadge,
  meta,
  footerLeft,
  className = "",
}) => {
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (onImageError) {
      onImageError(e);
      return;
    }
    const target = e.currentTarget;
    if (target.dataset.fallbackApplied) return;
    target.dataset.fallbackApplied = "1";
    target.onerror = null;
    target.src = fallbackImage;
  };

  return (
    <div
      className={`group flex h-full w-full flex-col rounded-3xl relative cursor-pointer ${className}`}
    >
      {/* Top-Right Frosted Notch Action (kept outside primary stretched link) */}
      {topRightNotch && (
        <div className="absolute z-20 rounded-2xl rounded-r-none rounded-tr-3xl w-12 h-12 bg-white/40 backdrop-blur-xs right-0 top-0 flex items-center justify-center">
          {topRightNotch}
        </div>
      )}

      <div className="flex flex-1 flex-col w-full h-full">
        {/* Top Layered Rounded-3xl Image Container */}
        <div
          className={`relative z-10 w-full rounded-3xl ${imageHeightClass} bg-surface-muted overflow-hidden shadow-xs`}
        >
          {imageElement ?? (
            <img
              draggable={false}
              alt={imageAlt || title}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover ${imagePositionClass} group-hover:scale-105 transition-transform duration-500 ease-out`}
              src={image || fallbackImage}
              onError={handleImgError}
            />
          )}
          {topLeftOverlay && (
            <div className="absolute top-3 left-3 z-20">{topLeftOverlay}</div>
          )}
          {bottomLeftOverlay && (
            <div className="absolute bottom-3 left-3 z-10">{bottomLeftOverlay}</div>
          )}
        </div>

        {/* Bottom Overlapping Surface Body */}
        <div className="relative z-0 -mt-6 flex flex-1 flex-col bg-surface shadow-md rounded-b-3xl md:px-4 px-3 pt-8 pb-4 border border-border">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base sm:text-lg font-semibold text-ink group-hover:text-action transition-colors line-clamp-1">
              {title}
            </h3>
            {titleBadge && <div className="shrink-0">{titleBadge}</div>}
          </div>

          {subtitle && (
            <p className="mt-1 text-xs text-ink-muted line-clamp-2 leading-relaxed">
              {subtitle}
            </p>
          )}

          {meta && <div className="mt-3">{meta}</div>}

          {(href || footerLeft) && (
            <div className="mt-auto pt-4 border-t border-border/70 flex items-center justify-between gap-2">
              {footerLeft ? (
                <div className="relative z-20">{footerLeft}</div>
              ) : (
                <span aria-hidden="true" />
              )}

              {href && (
                <a
                  href={href}
                  aria-label={ariaLabel || `${actionLabel} about ${title}`}
                  className="group/btn inline-flex items-center gap-1 whitespace-nowrap transition-all duration-150 text-xs font-medium text-ink group-hover:text-action after:absolute after:inset-0 after:z-[15]"
                >
                  <span>{actionLabel}</span>
                  {actionIcon ?? (
                    <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  )}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
