import React, { useState } from "react";
import { X, HelpCircle, ClipboardCheck, Send } from "lucide-react";
import { DiscardConfirmDialog } from "./DiscardConfirmDialog.js";

interface AskCommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onThreadCreated?: (newThread: any) => void;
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

export const AskCommunityModal: React.FC<AskCommunityModalProps> = ({
  isOpen,
  onClose,
  onThreadCreated,
}) => {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorCountry, setAuthorCountry] = useState("United States");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [dpdpConsent, setDpdpConsent] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdSlug, setCreatedSlug] = useState("");

  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  if (!isOpen) return null;

  const hasDirtyInput = title.trim().length > 0 || content.trim().length > 0 || tagsInput.trim().length > 0;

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
    setContent("");
    setTagsInput("");
    setAuthorName("");
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 10) {
      setError("Please provide a question title with at least 10 characters.");
      return;
    }
    if (content.trim().length < 20) {
      setError("Please explain your medical or travel question in at least 20 characters.");
      return;
    }
    if (!dpdpConsent) {
      setError("Please consent to the DPDP Act 2023 healthcare community guidelines.");
      return;
    }

    setLoading(true);
    setError(null);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);

    try {
      const res = await fetch("/api/v1/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          content: content.trim(),
          tags,
          authorName: authorName.trim() || "International Patient",
          authorCountry: authorCountry.trim() || "International Patient",
          isAnonymous,
          isStory: false,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to submit question");
      }

      setSuccess(true);
      setCreatedSlug(json.data.slug);
      if (onThreadCreated) {
        onThreadCreated(json.data);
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
          <div className="relative bg-action text-white p-5 sm:p-6 shrink-0">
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
                <HelpCircle className="size-5 text-white" />
              </div>
              <div>
                <span className="text-xs font-medium text-white/85">
                  Ask Akeezo Community
                </span>
                <h2 className="text-lg sm:text-xl font-bold leading-tight">
                  Ask Medical Travel Question
                </h2>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-6 overflow-y-auto flex-1">
            {success ? (
              <div className="text-center py-6 space-y-4">
                <div className="size-14 rounded-xl bg-surface-teal text-action border border-border-teal mx-auto flex items-center justify-center">
                  <ClipboardCheck className="size-7" />
                </div>
                <h3 className="text-xl font-bold text-ink">Question Published to Community</h3>
                <p className="text-xs text-ink-muted max-w-md mx-auto">
                  Your question has been posted to the Akeezo community. Accredited doctors and experienced patients will be able to view and answer it.
                </p>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`/community/${createdSlug}`}
                    className="inline-flex items-center gap-2 bg-action hover:bg-action-hover text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors"
                  >
                    View Your Question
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

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Topic Category <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs font-medium text-ink bg-surface-muted border border-border rounded-lg px-3.5 py-2.5 outline-none focus:bg-surface focus:border-action transition-colors cursor-pointer"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Question Title */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Question Headline <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Is Rhinoplasty at Yanhee Hospital safe for international travelers?"
                    className="w-full text-sm font-medium text-ink bg-surface-muted border border-border rounded-lg px-3.5 py-2.5 outline-none focus:bg-surface focus:border-action transition-colors"
                    maxLength={160}
                    required
                  />
                  <span className="block text-[11px] text-ink-muted mt-1">
                    Be specific about procedure, destination country, or hospital name ({160 - title.length} chars left)
                  </span>
                </div>

                {/* Detailed Content */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Details &amp; Clinical Context <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Provide details about your medical condition, current recommendations, intended travel dates, or specific questions for doctors and past patients..."
                    className="w-full text-xs text-ink bg-surface-muted border border-border rounded-lg p-3 outline-none focus:bg-surface focus:border-action transition-colors resize-none"
                    required
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="e.g. YanheeHospital, Rhinoplasty, RecoveryTime, Visa"
                    className="w-full text-xs bg-surface-muted border border-border rounded-lg px-3.5 py-2 outline-none focus:bg-surface focus:border-action transition-colors"
                  />
                </div>

                {/* Author Info & Country */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Your Name / Display Alias
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder={isAnonymous ? "Anonymous Patient" : "e.g. Sarah M."}
                      disabled={isAnonymous}
                      className="w-full text-xs bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Country of Origin
                    </label>
                    <select
                      value={authorCountry}
                      onChange={(e) => setAuthorCountry(e.target.value)}
                      className="w-full text-xs bg-surface-muted border border-border rounded-lg px-3 py-2 outline-none focus:bg-surface focus:border-action cursor-pointer"
                    >
                      <option value="United States">United States (US)</option>
                      <option value="United Kingdom">United Kingdom (UK)</option>
                      <option value="United Arab Emirates">United Arab Emirates (UAE)</option>
                      <option value="Canada">Canada (CA)</option>
                      <option value="Australia">Australia (AU)</option>
                      <option value="Germany">Germany (DE)</option>
                      <option value="Nigeria">Nigeria (NG)</option>
                      <option value="Kenya">Kenya (KE)</option>
                      <option value="International Patient">Other International</option>
                    </select>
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
                    Post anonymously (your name will appear as &ldquo;Anonymous Patient&rdquo;)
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
                    I agree to the Akeezo Community Guidelines. I understand this forum is informational and does not constitute a formal doctor-patient relationship. Protected under DPDP Act 2023.
                  </span>
                </label>

                {/* Action Buttons */}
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
                    <span>{loading ? "Posting..." : "Post Question"}</span>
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
        title="Discard community question?"
        description="You have written a question. Would you like to stay and publish it or discard your entry?"
      />
    </>
  );
};
