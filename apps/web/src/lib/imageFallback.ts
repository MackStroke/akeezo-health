import type React from "react";

export const AKEEZO_PLACEHOLDER_IMAGE = "/images/placeholder.svg";

/**
 * Handles broken card/profile images safely without infinite retry loops.
 * Attempts an explicit secondary fallback URL once (when provided and distinct),
 * and guarantees final fallback to the grey Akeezo-branded placeholder image.
 */
export function handleImageError(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallbackUrl?: string,
  placeholderUrl: string = AKEEZO_PLACEHOLDER_IMAGE
): void {
  const target = e.currentTarget;
  if (
    fallbackUrl &&
    fallbackUrl !== placeholderUrl &&
    !target.dataset.triedFallback
  ) {
    target.dataset.triedFallback = "1";
    target.src = fallbackUrl;
    return;
  }
  target.onerror = null;
  target.src = placeholderUrl;
}
