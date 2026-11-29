import React, { useEffect, useRef, useState } from "react";

export interface StickySectionItem {
  id: string;
  label: string;
}

export interface StickySectionSubnavProps {
  items: StickySectionItem[];
  ariaLabel?: string;
  rightSlot?: React.ReactNode;
  className?: string;
  activeId?: string;
  onSelect?: (id: string) => void;
}

/** Scroll smoothly (or instantly under reduced motion) to an in-page section below sticky header chrome. */
export function scrollToSectionWithHeaderOffset(sectionId: string, extraGap = 16): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const target = document.getElementById(sectionId);
  if (!target) return;

  const headerEl = document.querySelector("header");
  const subnavEl = document.querySelector('[data-slot="sticky-section-subnav"]');
  const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 0;
  const subnavHeight = subnavEl ? subnavEl.getBoundingClientRect().height : 0;

  const totalOffset = headerHeight + subnavHeight + extraGap;
  const targetTop = target.getBoundingClientRect().top + window.scrollY - totalOffset;

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

/**
 * Sticky in-page section navigation positioned cleanly below the two-tier SiteHeader
 * (`51px` on mobile/tablet, `122px` on lg+ desktop), with scroll-spy, ARIA state, and keyboard navigation.
 */
export const StickySectionSubnav: React.FC<StickySectionSubnavProps> = ({
  items,
  ariaLabel = "Page sections navigation",
  rightSlot,
  className = "",
  activeId: controlledActiveId,
  onSelect,
}) => {
  const [internalActiveId, setInternalActiveId] = useState<string>(items[0]?.id || "");
  const activeId = controlledActiveId ?? internalActiveId;
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const sectionIds = items.map((i) => i.id).filter(Boolean);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setInternalActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-180px 0px -55% 0px",
        threshold: [0, 0.25],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const activeBtn = activeId ? itemRefs.current[activeId] : null;
    if (!activeBtn) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    activeBtn.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeId]);

  const handleSelect = (id: string) => {
    setInternalActiveId(id);
    if (onSelect) {
      onSelect(id);
    } else {
      scrollToSectionWithHeaderOffset(id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = items.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      const targetItem = items[nextIndex];
      if (targetItem) {
        itemRefs.current[targetItem.id]?.focus();
      }
    }
  };

  return (
    <div
      data-slot="sticky-section-subnav"
      className={`sticky top-[51px] lg:top-[122px] z-40 bg-surface/95 backdrop-blur-md border-b border-border shadow-xs transition-colors motion-reduce:transition-none ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative flex items-center gap-2">
        <nav
          aria-label={ariaLabel}
          className="relative flex-1 min-w-0 flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none py-2"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {items.map((item, idx) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                type="button"
                aria-current={isActive ? "location" : undefined}
                onClick={() => handleSelect(item.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`min-h-10 px-3.5 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all duration-150 motion-reduce:transition-none motion-reduce:active:scale-100 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${
                  isActive
                    ? "bg-surface-teal text-action border-b-action font-bold shadow-2xs"
                    : "text-ink-muted hover:text-ink hover:bg-surface-muted border-b-transparent font-semibold"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Subtle right-edge scroll hint on narrow viewports */}
        <div
          aria-hidden="true"
          className="lg:hidden pointer-events-none w-6 self-stretch shrink-0 -ml-6 bg-gradient-to-l from-surface to-transparent"
        />

        {rightSlot && <div className="shrink-0 pl-2 py-1.5">{rightSlot}</div>}
      </div>
    </div>
  );
};
