import React, { useState } from "react";
import {
  MessageSquare,
  ThumbsUp,
  Eye,
  BadgeCheck,
  Share2,
  Stethoscope,
  FileText,
  ClipboardCheck,
} from "lucide-react";
import type { CommunityThread } from "@akeezo/contracts";
import { useCurrency } from "../context/CurrencyContext.js";

interface CommunityThreadCardProps {
  thread: CommunityThread;
  onUpvote?: (id: string) => void;
}

function formatUtcDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export const CommunityThreadCard: React.FC<CommunityThreadCardProps> = ({ thread, onUpvote }) => {
  const { formatPriceRange } = useCurrency();
  const [upvotes, setUpvotes] = useState(thread.upvotes);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleUpvote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasUpvoted) {
      setUpvotes((prev) => prev + 1);
      setHasUpvoted(true);
      if (onUpvote) {
        onUpvote(thread.id);
      } else {
        fetch(`/api/v1/community/${thread.id}/upvote`, { method: "POST" }).catch(() => {});
      }
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/community/${thread.slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const dateFormatted = formatUtcDate(thread.createdAt);

  return (
    <article className="relative cursor-pointer group bg-surface rounded-xl border border-border hover:border-action/40 transition-colors p-5 sm:p-6 flex flex-col justify-between">
      <div>
        {/* Meta strip: Author & topic classification */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 pb-3 border-b border-border/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={thread.author.avatar || "/uploads/about/testi-review.webp"}
              alt={thread.author.name}
              className="size-8 rounded-full object-cover border border-border shrink-0"
              loading="lazy"
            />
            <div className="text-xs min-w-0">
              <div className="font-semibold text-ink flex items-center gap-1.5">
                <span className="truncate">
                  {thread.author.isAnonymous ? "Anonymous Patient" : thread.author.name}
                </span>
                {thread.author.isVerifiedPatient && (
                  <span title="Verified Patient">
                    <BadgeCheck className="size-3.5 text-action shrink-0" />
                  </span>
                )}
              </div>
              <div className="text-ink-muted text-[11px] flex items-center gap-1.5">
                <span>{thread.author.country}</span>
                {thread.author.countryCode && (
                  <span className="text-[11px] text-ink-muted">({thread.author.countryCode})</span>
                )}
                <span>&middot;</span>
                <time dateTime={thread.createdAt}>{dateFormatted}</time>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {thread.isPinned && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-surface-muted text-ink border border-border">
                Pinned
              </span>
            )}
            {thread.isStory && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-surface-orange text-brand-orange-hover border border-border-orange">
                <FileText className="size-3" />
                Patient Journey Story
              </span>
            )}
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-surface-teal text-action border border-border-teal">
              {thread.category}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-ink group-hover:text-action transition-colors leading-snug mb-2">
          <a
            href={`/community/${thread.slug}`}
            className="hover:underline focus:outline-none focus:ring-2 focus:ring-action rounded-sm after:absolute after:inset-0 after:z-10"
          >
            {thread.title}
          </a>
        </h3>

        {/* Content Excerpt */}
        <p className="text-sm text-ink-muted line-clamp-3 leading-relaxed mb-4">
          {thread.content}
        </p>

        {/* Patient Journey Tabular Spec Strip */}
        {thread.isStory && thread.storyDetails && (
          <dl className="mb-4 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border border border-border rounded-lg bg-surface-muted/50 text-xs">
            <div className="p-3">
              <dt className="text-[11px] font-medium text-ink-muted">Hospital</dt>
              <dd className="font-semibold text-ink line-clamp-1 mt-0.5">{thread.storyDetails.hospitalName}</dd>
            </div>
            <div className="p-3">
              <dt className="text-[11px] font-medium text-ink-muted">Total Cost</dt>
              <dd className="font-bold text-action tabular-nums mt-0.5">{formatPriceRange(thread.storyDetails.costUsd)}</dd>
            </div>
            <div className="p-3">
              <dt className="text-[11px] font-medium text-ink-muted">Recovery</dt>
              <dd className="font-semibold text-ink tabular-nums mt-0.5">{thread.storyDetails.recoveryDays} Days</dd>
            </div>
            <div className="p-3">
              <dt className="text-[11px] font-medium text-ink-muted">Patient Rating</dt>
              <dd className="font-bold text-ink tabular-nums mt-0.5">{thread.storyDetails.rating}.0 / 5</dd>
            </div>
          </dl>
        )}

        {/* Doctor Verified Answer Callout */}
        {thread.isDoctorAnswered && thread.doctorAnswerPreview && (
          <div className="mb-4 p-3.5 bg-surface-teal/40 border border-border-teal rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Stethoscope className="size-3.5 text-action shrink-0" />
              <span className="text-xs font-bold text-ink">
                Verified Doctor Answer
              </span>
              <span className="text-xs text-ink-muted">
                by {thread.doctorAnswerPreview.doctorName}
              </span>
            </div>
            <p className="text-xs text-ink-muted line-clamp-2 pl-5.5 leading-relaxed">
              &ldquo;{thread.doctorAnswerPreview.answerSnippet}&rdquo;
            </p>
          </div>
        )}

        {/* Tags */}
        {thread.tags && thread.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {thread.tags.slice(0, 4).map((tag, idx) => (
              <span key={idx} className="text-[11px] text-ink-muted font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Actions & Stats */}
      <div className="relative z-20 pt-3.5 border-t border-border/70 flex items-center justify-between text-xs text-ink-muted">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleUpvote}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
              hasUpvoted
                ? "bg-action text-white"
                : "bg-surface-muted hover:bg-surface-teal text-ink border border-border"
            }`}
            aria-label="Upvote this discussion"
          >
            <ThumbsUp className={`size-3.5 ${hasUpvoted ? "fill-white" : ""}`} />
            <span className="tabular-nums">{upvotes}</span>
          </button>

          <a
            href={`/community/${thread.slug}#replies`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-surface-muted font-medium text-ink-muted hover:text-action transition-colors"
          >
            <MessageSquare className="size-3.5" />
            <span className="tabular-nums">
              {thread.repliesCount} {thread.repliesCount === 1 ? "Reply" : "Replies"}
            </span>
          </a>

          <span className="hidden sm:inline-flex items-center gap-1 text-ink-muted">
            <Eye className="size-3.5" />
            <span className="tabular-nums">{thread.viewsCount} views</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1 text-ink-muted hover:text-action transition-colors px-2 py-1.5 rounded-lg hover:bg-surface-muted cursor-pointer"
          title="Copy link to discussion"
        >
          {copied ? <ClipboardCheck className="size-3.5 text-action" /> : <Share2 className="size-3.5" />}
          <span className="text-[11px] font-semibold">{copied ? "Copied" : "Share"}</span>
        </button>
      </div>
    </article>
  );
};
