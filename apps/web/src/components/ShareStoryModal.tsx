import React, { useState } from "react";
import { X, BookOpen, ClipboardCheck, Send } from "lucide-react";
import { DiscardConfirmDialog } from "./DiscardConfirmDialog.js";

interface ShareStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStoryCreated?: (newStory: any) => void;
}

const CATEGORIES = [
  "Cosmetic & Plastic Surgery",
  "IVF & Fertility Treatment",
  "Hair Transplant",
  "Dental Care",
  "Orthopedics & Spine",
  "Bariatric & Weight Loss",
  "Cardiac & Oncology",
  "Travel, Visa & Logistics",
];

export const ShareStoryModal: React.FC<ShareStoryModalProps> = ({
  isOpen,
  onClose,
  onStoryCreated,
}) => {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [procedure, setProcedure] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [costUsd, setCostUsd] = useState("");
  const [recoveryDays, setRecoveryDays] = useState(14);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorCountry, setAuthorCountry] = useState("United Kingdom");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [dpdpConsent, setDpdpConsent] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdSlug, setCreatedSlug] = useState("");

  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  if (!isOpen) return null;

  const hasDirtyInput =
    title.trim().length > 0 ||
    content.trim().length > 0 ||
    procedure.trim().length > 0 ||
    hospitalName.trim().length > 0;

  const handleCloseAttempt = () => {
    if (hasDirtyInput && !success) {
      setShowDiscardDialog(true);
    } else {
      resetAndClose();
    }
  };

  const resetAndClose = () => {
    setShowDiscardDialog(false);
    setTitle("");
    setProcedure("");
    setHospitalName("");
    setCostUsd("");
    setContent("");
    setAuthorName("");
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 10) {
      setError("Please provide a story title with at least 10 characters.");
      return;
    }
    if (content.trim().length < 25) {
      setError("Please provide a narrative of your journey with at least 25 characters.");
      return;
    }
    if (!dpdpConsent) {
      setError("Please consent to the community guidelines.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          tags: [hospitalName.replace(/\s+/g, ""), procedure.replace(/\s+/g, ""), "PatientStory"].filter(Boolean),
          content: content.trim(),
          authorName: authorName.trim() || "International Patient",
          authorCountry: authorCountry.trim() || "International Patient",
          isAnonymous,
          isStory: true,
          storyDetails: {
            hospitalName: hospitalName.trim() || "International Hospital",
            procedure: procedure.trim() || "Medical Procedure",
            costUsd: costUsd.trim() ? (costUsd.startsWith("$") ? costUsd : `$${costUsd}`) : "$3,000",
            recoveryDays: Number(recoveryDays) || 14,
            rating: Number(rating) || 5,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to submit story");
      }

      setSuccess(true);
      setCreatedSlug(json.data.slug);
      if (onStoryCreated) {
        onStoryCreated(json.data);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink/65 font-sans"
        onClick={handleCloseAttempt}
      >
        <div
          className="relative w-full max-w-xl bg-surface rounded-2xl shadow-xl border border-border overflow-hidden flex flex-col max-h-[92vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative bg-navy text-white p-5 sm:p-6 shrink-0">
            <button
              type="button"
              onClick={handleCloseAttempt}
              className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div className="size-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <BookOpen className="size-5 text-white" />
              </div>
              <div>
                <span className="text-xs font-medium text-white/85">
                  Patient Journey Report
                </span>
                <h2 className="text-lg sm:text-xl font-bold leading-tight">
                  Share Your Medical Travel Journey
                </h2>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-5 sm:p-6 overflow-y-auto flex-1">
            {success ? (
              <div className="text-center py-6 space-y-4">
                <div className="size-14 rounded-xl bg-surface-teal text-action border border-border-teal mx-auto flex items-center justify-center">
                  <ClipboardCheck className="size-7" />
                </div>
                <h3 className="text-xl font-bold text-ink">Your Journey Story is Published</h3>
                <p className="text-xs text-ink-muted max-w-md mx-auto">
                  Thank you for sharing your cost and recovery breakdown with future patients. Your story is now live on the Akeezo Community.
                </p>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`/community/${createdSlug}`}
                    className="inline-flex items-center gap-2 bg-action hover:bg-action-hover text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors"
                  >
                    View Your Story
                  </a>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-5 py-2.5 rounded-xl border border-border text-ink font-semibold text-xs hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold">
                    {error}
                  </div>
                )}

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Story Title <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. My Knee Replacement Journey at Medanta: From London to Delhi"
                    className="w-full text-sm font-medium text-ink bg-surface-muted border border-border rounded-lg px-3.5 py-2.5 outline-none focus:bg-surface focus:border-action transition-colors"
                    required
                  />
                </div>

                {/* Procedure & Hospital */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1.5">
                      Medical Procedure <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={procedure}
                      onChange={(e) => setProcedure(e.target.value)}
                      placeholder="e.g. Bilateral Knee Replacement"
                      className="w-full text-xs font-medium bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1.5">
                      Hospital / Clinic <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      placeholder="e.g. Medanta The Medicity, Gurugram"
                      className="w-full text-xs font-medium bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action"
                      required
                    />
                  </div>
                </div>

                {/* Category & Cost */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1.5">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full text-xs font-medium bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action cursor-pointer"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1.5">
                      Total Cost (USD)
                    </label>
                    <input
                      type="text"
                      value={costUsd}
                      onChange={(e) => setCostUsd(e.target.value)}
                      placeholder="e.g. $4,800"
                      className="w-full text-xs font-medium bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1.5">
                      Recovery Days
                    </label>
                    <input
                      type="number"
                      value={recoveryDays}
                      onChange={(e) => setRecoveryDays(Number(e.target.value))}
                      className="w-full text-xs font-medium bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action"
                      min={1}
                      max={365}
                    />
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Overall Hospital &amp; Care Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        type="button"
                        onClick={() => setRating(score)}
                        className={`size-8 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          score <= rating
                            ? "bg-surface-orange border-border-orange text-brand-orange-hover"
                            : "bg-surface-muted border-border text-ink-muted hover:text-ink"
                        }`}
                        aria-label={`${score} star rating`}
                      >
                        {score}
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-ink ml-2 tabular-nums">
                      {rating}.0 / 5
                    </span>
                  </div>
                </div>

                {/* Narrative */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Your Full Journey Narrative <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share what led you to travel abroad, how consultations went, hospital stay experience, pain management, recovery milestones, and advice for future patients..."
                    className="w-full text-xs text-ink bg-surface-muted border border-border rounded-lg p-3 outline-none focus:bg-surface focus:border-action transition-colors resize-none"
                    required
                  />
                </div>

                {/* Author Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Author Name / Alias
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder={isAnonymous ? "Anonymous Patient" : "e.g. Arthur P."}
                      disabled={isAnonymous}
                      className="w-full text-xs bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Home Country
                    </label>
                    <input
                      type="text"
                      value={authorCountry}
                      onChange={(e) => setAuthorCountry(e.target.value)}
                      placeholder="e.g. United Kingdom"
                      className="w-full text-xs bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action"
                    />
                  </div>
                </div>

                {/* Anonymous Toggle */}
                <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="size-4 rounded text-action focus:ring-action cursor-pointer"
                  />
                  <span className="text-xs text-ink font-medium">
                    Post anonymously without displaying full name
                  </span>
                </label>

                {/* DPDP Consent */}
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={dpdpConsent}
                    onChange={(e) => setDpdpConsent(e.target.checked)}
                    className="mt-0.5 size-4 rounded text-action focus:ring-action cursor-pointer"
                  />
                  <span className="text-[11px] text-ink-muted leading-snug">
                    I confirm this review represents my authentic medical experience abroad. Protected under DPDP Act 2023.
                  </span>
                </label>

                {/* Footer Buttons */}
                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleCloseAttempt}
                    className="text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 bg-brand-orange-alt hover:bg-brand-orange text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Send className="size-3.5" />
                    <span>{loading ? "Publishing..." : "Publish Journey Story"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <DiscardConfirmDialog
        isOpen={showDiscardDialog}
        onComplete={() => setShowDiscardDialog(false)}
        onDiscard={resetAndClose}
        title="Discard patient journey story?"
        description="You have written your medical experience. Would you like to stay and complete it or discard it?"
      />
    </>
  );
};
