import React, { useState } from "react";
import type { PublicRouteResponseDTO, CommunityThread, CommunityReply } from "@akeezo/contracts";
import {
  ChevronRight,
  ThumbsUp,
  MessageSquare,
  Eye,
  BadgeCheck,
  Share2,
  Stethoscope,
  FileText,
  Building2,
  Send,
  FileCheck,
  ClipboardCheck,
  ArrowLeft,
} from "lucide-react";
import { SiteHeader } from "../components/SiteHeader.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { useCurrency } from "../context/CurrencyContext.js";

function formatUtcDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export interface CommunityThreadTemplateProps {
  data: PublicRouteResponseDTO;
}

export const CommunityThreadTemplate: React.FC<CommunityThreadTemplateProps> = ({ data }) => {
  const { siteSettings } = data;
  const { formatPriceRange } = useCurrency(siteSettings?.currencySettings);
  const thread = ((data.payload as any)?.thread as CommunityThread) || null;

  if (!thread) {
    return (
      <div className="min-h-screen bg-surface-muted flex flex-col justify-between font-sans text-ink">
        <SiteHeader siteSettings={siteSettings} activePath="/community" />
        <div className="max-w-xl mx-auto py-20 px-4 text-center">
          <h1 className="text-2xl font-bold text-ink mb-2">Discussion Not Found</h1>
          <p className="text-sm text-ink-muted mb-6">
            The requested community discussion thread may have been moved or is undergoing moderation.
          </p>
          <a
            href="/community"
            className="inline-flex items-center gap-2 bg-action hover:bg-action-hover text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Return to Community</span>
          </a>
        </div>
        <SiteFooter siteSettings={siteSettings} />
      </div>
    );
  }

  const [upvotes, setUpvotes] = useState(thread.upvotes);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [replies, setReplies] = useState<CommunityReply[]>(thread.replies || []);
  const [copied, setCopied] = useState(false);

  const [replyText, setReplyText] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [isDoctor, setIsDoctor] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replySuccess, setReplySuccess] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const handleUpvote = async () => {
    if (!hasUpvoted) {
      setUpvotes((prev) => prev + 1);
      setHasUpvoted(true);
      fetch(`/api/v1/community/${thread.id}/upvote`, { method: "POST" }).catch(() => {});
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (replyText.trim().length < 5) {
      setReplyError("Reply must be at least 5 characters.");
      return;
    }

    setSubmittingReply(true);
    setReplyError(null);

    try {
      const res = await fetch(`/api/v1/community/${thread.id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: replyText.trim(),
          authorName: authorName.trim() || (isDoctor ? "Specialist Doctor" : "Community Member"),
          role: isDoctor ? "doctor" : "patient",
          specialty: isDoctor ? specialty.trim() : undefined,
          hospitalName: isDoctor ? hospitalName.trim() : undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to post reply.");
      }

      setReplies((prev) => [...prev, json.data]);
      setReplyText("");
      setReplySuccess(true);
      setTimeout(() => setReplySuccess(false), 4000);
    } catch (err: any) {
      setReplyError(err.message || "Error submitting reply.");
    } finally {
      setSubmittingReply(false);
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: thread.title,
      text: thread.content,
      answerCount: replies.length,
      upvoteCount: upvotes,
      datePublished: thread.createdAt,
      author: {
        "@type": "Person",
        name: thread.author.isAnonymous ? "Anonymous Patient" : thread.author.name,
      },
      ...(replies.length > 0 && {
        acceptedAnswer: {
          "@type": "Answer",
          text: replies[0].content,
          datePublished: replies[0].createdAt,
          upvoteCount: replies[0].upvotes || 1,
          author: {
            "@type": "Person",
            name: replies[0].author.name,
          },
        },
      }),
    },
  };

  const doctorReplies = replies.filter((r) => r.isVerifiedDoctorResponse);
  const peerReplies = replies.filter((r) => !r.isVerifiedDoctorResponse);

  return (
    <div className="min-h-screen bg-surface-muted font-sans text-ink selection:bg-surface-teal selection:text-action flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader siteSettings={siteSettings} activePath="/community" />

      {/* Breadcrumb Navigation */}
      <div className="bg-surface border-b border-border py-3 px-4 md:px-10">
        <div className="max-w-[1324px] mx-auto flex items-center gap-1.5 text-xs text-ink-muted overflow-x-auto">
          <a href="/" className="hover:text-action">Home</a>
          <ChevronRight className="size-3 shrink-0" />
          <a href="/community" className="hover:text-action">Community</a>
          <ChevronRight className="size-3 shrink-0" />
          <span>{thread.category}</span>
          <ChevronRight className="size-3 shrink-0" />
          <span className="text-ink font-semibold truncate max-w-xs">{thread.title}</span>
        </div>
      </div>

      {/* Main Container */}
      <main className="max-w-[1324px] mx-auto px-4 md:px-10 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Thread & Answers (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Discussion Post */}
          <article className="bg-surface rounded-xl border border-border p-6 sm:p-8">
            {/* Category & Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-border/70">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-surface-teal text-action border border-border-teal">
                  {thread.category}
                </span>
                {thread.isStory && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-surface-orange text-brand-orange-hover border border-border-orange">
                    <FileText className="size-3.5" />
                    Patient Story
                  </span>
                )}
              </div>
              <time dateTime={thread.createdAt} className="text-xs text-ink-muted">
                {formatUtcDate(thread.createdAt)}
              </time>
            </div>

            {/* Author Section */}
            <div className="flex items-center gap-3 mb-5">
              <img
                src={thread.author.avatar || "/uploads/about/testi-review.webp"}
                alt={thread.author.name}
                className="size-11 rounded-full object-cover border border-border"
              />
              <div>
                <div className="font-bold text-sm text-ink flex items-center gap-1.5">
                  <span>{thread.author.isAnonymous ? "Anonymous Patient" : thread.author.name}</span>
                  {thread.author.isVerifiedPatient && (
                    <span title="Verified Patient">
                      <BadgeCheck className="size-4 text-action" />
                    </span>
                  )}
                </div>
                <div className="text-xs text-ink-muted">
                  From <strong className="text-ink">{thread.author.country}</strong>{" "}
                  {thread.author.countryCode && `(${thread.author.countryCode})`}
                </div>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl font-bold text-ink leading-snug mb-4">
              {thread.title}
            </h1>

            {/* Story Details Strip */}
            {thread.isStory && thread.storyDetails && (
              <dl className="mb-6 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border border border-border rounded-lg bg-surface-muted/60 text-xs">
                <div className="p-3.5">
                  <dt className="text-[11px] font-medium text-ink-muted">Hospital</dt>
                  <dd className="font-semibold text-ink mt-0.5">{thread.storyDetails.hospitalName}</dd>
                </div>
                <div className="p-3.5">
                  <dt className="text-[11px] font-medium text-ink-muted">Total Cost</dt>
                  <dd className="font-bold text-action text-sm tabular-nums mt-0.5">{formatPriceRange(thread.storyDetails.costUsd)}</dd>
                </div>
                <div className="p-3.5">
                  <dt className="text-[11px] font-medium text-ink-muted">Recovery Time</dt>
                  <dd className="font-semibold text-ink tabular-nums mt-0.5">{thread.storyDetails.recoveryDays} Days</dd>
                </div>
                <div className="p-3.5">
                  <dt className="text-[11px] font-medium text-ink-muted">Patient Rating</dt>
                  <dd className="font-bold text-ink tabular-nums mt-0.5">{thread.storyDetails.rating}.0 / 5</dd>
                </div>
              </dl>
            )}

            {/* Full Content */}
            <div className="text-sm text-ink leading-relaxed whitespace-pre-line space-y-3 mb-6">
              {thread.content}
            </div>

            {/* Tags */}
            {thread.tags && thread.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6 pt-3 border-t border-border/70">
                {thread.tags.map((tag, idx) => (
                  <span key={idx} className="text-xs font-medium text-ink-muted bg-surface-muted px-2.5 py-1 rounded-md border border-border/70">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Post Engagement Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-border/70 text-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleUpvote}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                    hasUpvoted
                      ? "bg-action text-white"
                      : "bg-surface-muted hover:bg-surface-teal text-ink border border-border"
                  }`}
                >
                  <ThumbsUp className={`size-3.5 ${hasUpvoted ? "fill-white" : ""}`} />
                  <span className="tabular-nums">Helpful ({upvotes})</span>
                </button>

                <span className="text-ink-muted flex items-center gap-1 tabular-nums">
                  <Eye className="size-3.5" />
                  <span>{thread.viewsCount} views</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 text-ink-muted hover:text-action px-3 py-1.5 rounded-lg hover:bg-surface-muted font-semibold cursor-pointer"
              >
                {copied ? <ClipboardCheck className="size-3.5 text-action" /> : <Share2 className="size-3.5" />}
                <span>{copied ? "Link Copied" : "Share"}</span>
              </button>
            </div>
          </article>

          {/* Doctor Verified Answers Section */}
          {doctorReplies.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-ink flex items-center gap-2">
                <Stethoscope className="size-4 text-action" />
                <span>Verified Doctor &amp; Clinical Specialist Answers</span>
              </h2>

              {doctorReplies.map((reply) => (
                <div
                  key={reply.id}
                  className="bg-surface border border-border-teal rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/70">
                    <div className="flex items-center gap-3">
                      <img
                        src={reply.author.avatar || "/uploads/doctors/doctor-2220.jpg"}
                        alt={reply.author.name}
                        className="size-11 rounded-full object-cover object-top border border-border-teal shrink-0"
                      />
                      <div>
                        <div className="font-bold text-sm text-ink flex flex-wrap items-center gap-2">
                          <span>{reply.author.name}</span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-surface-teal text-action border border-border-teal">
                            Verified Doctor
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">{reply.author.specialty || "Specialist Surgeon"}</p>
                        <p className="text-[11px] text-ink-muted font-medium">{reply.author.hospitalName}</p>
                      </div>
                    </div>
                    <time dateTime={reply.createdAt} className="text-xs text-ink-muted">
                      {formatUtcDate(reply.createdAt)}
                    </time>
                  </div>

                  <div className="text-sm text-ink leading-relaxed whitespace-pre-line">
                    {reply.content}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs border-t border-border/60">
                    <span className="text-[11px] text-ink-muted">
                      Accredited clinical perspective for international patients
                    </span>
                    {reply.author.doctorId && (
                      <a
                        href={`/doctors/${reply.author.doctorId}`}
                        className="inline-flex items-center gap-1 font-semibold text-action hover:underline"
                      >
                        <span>Doctor Profile</span>
                        <ChevronRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Peer Community Replies */}
          <div id="replies" className="space-y-4">
            <h2 className="text-sm font-bold text-ink flex items-center gap-2">
              <MessageSquare className="size-4 text-action" />
              <span>Community Replies ({peerReplies.length})</span>
            </h2>

            {peerReplies.length === 0 ? (
              <div className="bg-surface rounded-xl border border-border p-6 text-center text-xs text-ink-muted">
                No peer replies yet. Share your experience or advice below.
              </div>
            ) : (
              <div className="space-y-3">
                {peerReplies.map((reply) => (
                  <div key={reply.id} className="bg-surface rounded-xl border border-border p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <img
                          src={reply.author.avatar || "/uploads/about/testi-review.webp"}
                          alt={reply.author.name}
                          className="size-7 rounded-full object-cover border border-border"
                        />
                        <span className="font-semibold text-ink">{reply.author.name}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-muted text-ink-muted border border-border capitalize">
                          {reply.author.role}
                        </span>
                      </div>
                      <time dateTime={reply.createdAt} className="text-[11px] text-ink-muted">
                        {formatUtcDate(reply.createdAt)}
                      </time>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed whitespace-pre-line pl-9">
                      {reply.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Reply Form */}
          <div className="bg-surface rounded-xl border border-border p-6 space-y-4">
            <h3 className="text-sm font-bold text-ink">Add Your Answer or Experience</h3>

            {replySuccess && (
              <div className="p-3 bg-surface-teal border border-border-teal text-action text-xs rounded-lg font-semibold">
                Your response has been added to the discussion.
              </div>
            )}
            {replyError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-semibold">
                {replyError}
              </div>
            )}

            <form onSubmit={handleReplySubmit} className="space-y-3 text-xs">
              <textarea
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Share your advice, recovery experience, or clinical insight..."
                className="w-full text-xs sm:text-sm p-3.5 bg-surface-muted border border-border rounded-xl outline-none focus:bg-surface focus:border-action transition-colors resize-none"
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Your Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Michael T."
                    className="w-full text-xs px-3 py-2 bg-surface-muted border border-border rounded-lg outline-none focus:bg-surface focus:border-action"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isDoctor}
                      onChange={(e) => setIsDoctor(e.target.checked)}
                      className="size-4 rounded text-action focus:ring-action cursor-pointer"
                    />
                    <span className="font-semibold text-ink">I am a Medical Doctor / Specialist</span>
                  </label>
                </div>
              </div>

              {isDoctor && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Medical Specialty</label>
                    <input
                      type="text"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="e.g. Plastic Surgeon"
                      className="w-full text-xs px-3 py-2 bg-surface-muted border border-border rounded-lg outline-none focus:bg-surface focus:border-action"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Hospital / Clinic</label>
                    <input
                      type="text"
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      placeholder="e.g. Yanhee Hospital"
                      className="w-full text-xs px-3 py-2 bg-surface-muted border border-border rounded-lg outline-none focus:bg-surface focus:border-action"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-ink-muted">
                  Protected under DPDP Act 2023. Keep medical advice educational.
                </span>

                <button
                  type="submit"
                  disabled={submittingReply}
                  className="inline-flex items-center gap-2 bg-action hover:bg-action-hover text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="size-3.5" />
                  <span>{submittingReply ? "Posting..." : "Post Reply"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[124px] lg:self-start lg:max-h-[calc(100vh-8.5rem)] lg:overflow-y-auto lg:pr-1">
          <a
            href="/community"
            className="inline-flex items-center gap-2 text-xs font-semibold text-action hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to All Community Discussions</span>
          </a>

          {/* Need Direct Hospital Quote */}
          <div className="bg-surface rounded-xl border border-border p-5 space-y-3">
            <div className="flex items-center gap-2 text-ink font-bold text-sm">
              <Building2 className="size-4 text-brand-orange-alt" />
              <span>Direct Hospital Estimates</span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Seeking an official surgical estimate or pre-travel medical opinion? Akeezo coordinates direct hospital rates with accredited centers in Bangkok, Istanbul, and Delhi.
            </p>
            <a
              href="/#opinion"
              className="w-full inline-flex items-center justify-center gap-1.5 bg-brand-orange-alt hover:bg-brand-orange text-white font-semibold text-xs py-2.5 rounded-xl transition-colors"
            >
              <span>Get Free Second Opinion</span>
              <ChevronRight className="size-3.5" />
            </a>
          </div>

          {/* Safety Disclaimer */}
          <div className="bg-surface rounded-xl border border-border p-5 text-xs space-y-2 text-ink-muted">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <FileCheck className="size-4 text-action" />
              <span>Medical Forum Guidelines</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Discussions and answers in the Akeezo Community are for peer information only. Always consult directly with an accredited physician before undergoing elective surgery or changing medication.
            </p>
          </div>
        </aside>
      </main>

      <SiteFooter siteSettings={siteSettings} />
    </div>
  );
};
