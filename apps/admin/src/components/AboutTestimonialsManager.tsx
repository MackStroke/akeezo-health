import React, { useEffect, useState } from "react";
import {
  Star,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  ExternalLink,
  KeyRound,
  Sparkles,
} from "lucide-react";

interface AboutTestimonialDraft {
  id: string;
  authorName: string;
  authorRoleOrLocation: string;
  avatarUrl: string;
  rating: number;
  quote: string;
  source: "google" | "trustpilot" | "manual";
  sourceLabel: string;
  dateLabel?: string;
  featured: boolean;
  active: boolean;
  order: number;
}

interface AboutTestimonialsManagerProps {
  reviewsSection: any;
  onChange: (nextReviewsSection: any) => void;
  onSaveAboutPage?: (overrideReviewsSection?: any) => Promise<void>;
}

const AVATAR_PRESETS = [
  { label: "Placeholder", url: "/images/placeholder.svg" },
  { label: "Patient 1", url: "/uploads/about/testi-woman.webp" },
  { label: "Patient 2", url: "/uploads/about/testi-blonde.webp" },
  { label: "Patient 3", url: "/uploads/about/testi-suit.webp" },
  { label: "Patient 4", url: "/uploads/about/testi-bearded.webp" },
  { label: "Patient 5", url: "/uploads/about/testi-elder.webp" },
  { label: "Patient 6", url: "/uploads/about/testi-review.webp" },
];

function getAuthHeaders(): Record<string, string> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("akeezo_auth_token") : null;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function StatusPill({ status }: { status?: string }) {
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" /> Connected Live
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
        <AlertTriangle className="w-3 h-3" /> Broken (Manual Fallback Active)
      </span>
    );
  }
  if (status === "manual") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        Manual Override
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
      Not Configured (Fallback)
    </span>
  );
}

export const AboutTestimonialsManager: React.FC<AboutTestimonialsManagerProps> = ({
  reviewsSection,
  onChange,
  onSaveAboutPage,
}) => {
  const section = reviewsSection || {};
  const manualSummary = section.manualSummary || {
    googleRating: "4.8",
    googleReviewCount: 0,
    googleProfileUrl: "https://g.page/r/CdcHj8nzvnyEEBM/review",
    googleBreakdown: [],
    trustpilotRating: "4.2",
    trustpilotReviewCount: 0,
    trustpilotProfileUrl: "https://www.trustpilot.com/evaluate/akeezo.com",
    patientsWorldwideLabel: "Global Care",
    patientsCountriesLabel: "US • UK • DE • AU",
    patientsWorldwideQuote: "",
  };
  const manualTestimonials: AboutTestimonialDraft[] = Array.isArray(section.manualTestimonials)
    ? section.manualTestimonials
    : [];
  const syncedTestimonials: AboutTestimonialDraft[] = Array.isArray(section.syncedTestimonials)
    ? section.syncedTestimonials
    : [];
  const integrationStatus = section.integrationStatus || {};

  // Live Integrations credentials state (loaded from /api/v1/admin/integrations)
  const [googleCfg, setGoogleCfg] = useState<any>({
    enabled: false,
    placeId: "",
    apiKey: "",
    apiKeyMasked: "",
    profileUrl: "https://g.page/r/CdcHj8nzvnyEEBM/review",
    mode: "live_with_fallback",
    status: "unconfigured",
  });
  const [trustpilotCfg, setTrustpilotCfg] = useState<any>({
    enabled: false,
    businessUnitId: "",
    domain: "akeezo.com",
    apiKey: "",
    apiKeyMasked: "",
    profileUrl: "https://www.trustpilot.com/evaluate/akeezo.com",
    mode: "live_with_fallback",
    status: "unconfigured",
  });
  const [loadingCfg, setLoadingCfg] = useState(false);
  const [savingCfg, setSavingCfg] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoadingCfg(true);
        const res = await fetch("/api/v1/admin/integrations", { headers: getAuthHeaders() });
        if (!res.ok) return;
        const json = await res.json();
        const data = json.data || {};
        if (!active) return;
        if (data.googleReviews) setGoogleCfg((prev: any) => ({ ...prev, ...data.googleReviews }));
        if (data.trustpilot) setTrustpilotCfg((prev: any) => ({ ...prev, ...data.trustpilot }));
      } catch {
      } finally {
        if (active) setLoadingCfg(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const updateSection = (patch: Record<string, any>) => {
    onChange({
      ...section,
      ...patch,
    });
  };

  const updateManualSummary = (patch: Record<string, any>) => {
    updateSection({
      manualSummary: {
        ...manualSummary,
        ...patch,
      },
    });
  };

  const handleSaveIntegrationsAndSync = async (runSync: boolean) => {
    try {
      setSavingCfg(true);
      if (runSync) setSyncing(true);
      setSyncFeedback(null);

      // 1. Persist integration credentials to SiteSettings
      const putRes = await fetch("/api/v1/admin/integrations", {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          googleReviews: googleCfg,
          trustpilot: trustpilotCfg,
        }),
      });
      if (!putRes.ok) {
        const err = await putRes.json().catch(() => ({}));
        throw new Error(err?.error?.message || "Failed to save integration credentials");
      }
      const putJson = await putRes.json();
      if (putJson.data?.googleReviews) setGoogleCfg(putJson.data.googleReviews);
      if (putJson.data?.trustpilot) setTrustpilotCfg(putJson.data.trustpilot);

      if (!runSync) {
        setSyncFeedback({ ok: true, msg: "Google Reviews & Trustpilot credentials saved." });
        return;
      }

      // 2. Run live sync right away
      const syncRes = await fetch("/api/v1/admin/about/reviews/sync", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          providers: ["google", "trustpilot"],
          googleReviews: googleCfg,
          trustpilot: trustpilotCfg,
        }),
      });
      const syncJson = await syncRes.json();
      const gOut = syncJson?.data?.google;
      const tOut = syncJson?.data?.trustpilot;
      const updatedReviewsSection = syncJson?.data?.reviewsSection;

      if (updatedReviewsSection) {
        onChange(updatedReviewsSection);
      }

      if (gOut?.status) {
        setGoogleCfg((prev: any) => ({
          ...prev,
          status: gOut.status,
          lastSyncedAt: gOut.syncedAt,
          lastError: gOut.error || "",
        }));
      }
      if (tOut?.status) {
        setTrustpilotCfg((prev: any) => ({
          ...prev,
          status: tOut.status,
          lastSyncedAt: tOut.syncedAt,
          lastError: tOut.error || "",
        }));
      }

      const parts: string[] = [];
      if (gOut) {
        parts.push(
          gOut.ok
            ? `Google: synced ${gOut.reviews.length} reviews (${gOut.rating}★)`
            : `Google: ${gOut.error}`
        );
      }
      if (tOut) {
        parts.push(
          tOut.ok
            ? `Trustpilot: synced ${tOut.reviews.length} reviews (${tOut.rating})`
            : `Trustpilot: ${tOut.error}`
        );
      }
      setSyncFeedback({
        ok: Boolean(gOut?.ok || tOut?.ok),
        msg: `${parts.join(" | ")}${
          !gOut?.ok || !tOut?.ok ? " — Broken providers automatically fall back to Manual Testimonials." : ""
        }`,
      });
    } catch (err: any) {
      setSyncFeedback({ ok: false, msg: err?.message || "Sync failed" });
    } finally {
      setSavingCfg(false);
      setSyncing(false);
    }
  };

  const handleAddManualTestimonial = () => {
    const nextItem: AboutTestimonialDraft = {
      id: `manual_${Date.now()}`,
      authorName: "",
      authorRoleOrLocation: "Verified Patient",
      avatarUrl: "/images/placeholder.svg",
      rating: 5,
      quote: "",
      source: "manual",
      sourceLabel: "Verified Patient",
      dateLabel: new Date().toISOString().slice(0, 10),
      featured: manualTestimonials.length === 0,
      active: true,
      order: manualTestimonials.length,
    };
    updateSection({
      manualTestimonials: [...manualTestimonials, nextItem],
    });
  };

  const updateManualItem = (index: number, patch: Partial<AboutTestimonialDraft>) => {
    const next = [...manualTestimonials];
    if (patch.featured) {
      for (let i = 0; i < next.length; i++) {
        if (i !== index) next[i] = { ...next[i], featured: false };
      }
    }
    next[index] = {
      ...next[index],
      ...patch,
      sourceLabel:
        patch.source && !patch.sourceLabel
          ? patch.source === "google"
            ? "Google Review"
            : patch.source === "trustpilot"
              ? "Trustpilot Review"
              : "Verified Patient"
          : patch.sourceLabel ?? next[index].sourceLabel,
    };
    updateSection({ manualTestimonials: next });
  };

  const moveManualItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= manualTestimonials.length) return;
    const next = [...manualTestimonials];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    updateSection({
      manualTestimonials: next.map((row, idx) => ({ ...row, order: idx })),
    });
  };

  const removeManualItem = (index: number) => {
    const next = manualTestimonials
      .filter((_, i) => i !== index)
      .map((row, idx) => ({ ...row, order: idx }));
    updateSection({ manualTestimonials: next });
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
      {/* Header & Source Mode Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#007A6C]" />
            <span>Testimonials, Google Reviews &amp; Trustpilot (Section 5)</span>
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Sync real reviews from Google Places &amp; Trustpilot. When an integration is unconfigured or broken, Section 5 automatically falls back to Manual Testimonials below.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={section.activeSourceMode || "auto"}
            onChange={(e) => updateSection({ activeSourceMode: e.target.value })}
            className="text-xs font-bold px-3 py-1.5 bg-white border border-slate-300 rounded-xl focus:border-[#007A6C] focus:outline-none"
          >
            <option value="auto">Auto: Live API + Manual Fallback</option>
            <option value="manual">Manual Override Only</option>
          </select>

          {onSaveAboutPage && (
            <button
              type="button"
              onClick={() => onSaveAboutPage(section)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#007A6C] hover:bg-[#005F54] rounded-xl shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Publish Reviews</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Status Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-700">Google:</span>
            <StatusPill status={googleCfg.status || integrationStatus.googleStatus} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-700">Trustpilot:</span>
            <StatusPill status={trustpilotCfg.status || integrationStatus.trustpilotStatus} />
          </div>
          <span className="text-[11px] text-slate-500">
            Active public mode:{" "}
            <strong className="text-slate-800 uppercase">
              {integrationStatus.resolvedFrom || (section.activeSourceMode === "manual" ? "manual" : "auto")}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={savingCfg || syncing}
            onClick={() => handleSaveIntegrationsAndSync(false)}
            className="px-3 py-1.5 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer disabled:opacity-50"
          >
            {savingCfg && !syncing ? "Saving..." : "Save API Config"}
          </button>
          <button
            type="button"
            disabled={syncing || loadingCfg}
            onClick={() => handleSaveIntegrationsAndSync(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-white bg-[#061E1B] hover:bg-slate-800 rounded-lg cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Syncing..." : "Save & Sync Live Reviews"}</span>
          </button>
        </div>
      </div>

      {syncFeedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
            syncFeedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          {syncFeedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <span>{syncFeedback.msg}</span>
        </div>
      )}

      {/* Provider Integration Credentials Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Google Reviews Config */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Google Reviews (Places API)</span>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(googleCfg.enabled)}
                onChange={(e) => setGoogleCfg({ ...googleCfg, enabled: e.target.checked })}
                className="rounded text-[#007A6C]"
              />
              <span>Enabled</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Google Place ID</label>
              <input
                type="text"
                value={googleCfg.placeId || ""}
                onChange={(e) => setGoogleCfg({ ...googleCfg, placeId: e.target.value })}
                placeholder="ChIJ..."
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                <KeyRound className="w-3 h-3" /> Places API Key (DPDP Masked)
              </label>
              <input
                type="password"
                value={googleCfg.apiKey || ""}
                onChange={(e) => setGoogleCfg({ ...googleCfg, apiKey: e.target.value })}
                placeholder={googleCfg.apiKeyMasked || "AIza... (paste to update)"}
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Public Google Reviews Link</label>
            <input
              type="url"
              value={googleCfg.profileUrl || ""}
              onChange={(e) => setGoogleCfg({ ...googleCfg, profileUrl: e.target.value })}
              placeholder="https://g.page/r/.../review"
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none"
            />
          </div>

          {(googleCfg.lastError || integrationStatus.googleLastError) && (
            <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
              <strong>Last error:</strong> {googleCfg.lastError || integrationStatus.googleLastError}
            </div>
          )}
        </div>

        {/* Trustpilot Config */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Trustpilot Business Reviews</span>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(trustpilotCfg.enabled)}
                onChange={(e) => setTrustpilotCfg({ ...trustpilotCfg, enabled: e.target.checked })}
                className="rounded text-[#007A6C]"
              />
              <span>Enabled</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Business Unit ID (or Domain)</label>
              <input
                type="text"
                value={trustpilotCfg.businessUnitId || ""}
                onChange={(e) => setTrustpilotCfg({ ...trustpilotCfg, businessUnitId: e.target.value })}
                placeholder="Business Unit ID (optional if domain set)"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                <KeyRound className="w-3 h-3" /> Trustpilot API Key
              </label>
              <input
                type="password"
                value={trustpilotCfg.apiKey || ""}
                onChange={(e) => setTrustpilotCfg({ ...trustpilotCfg, apiKey: e.target.value })}
                placeholder={trustpilotCfg.apiKeyMasked || "Paste Trustpilot API key"}
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Business Domain</label>
              <input
                type="text"
                value={trustpilotCfg.domain || "akeezo.com"}
                onChange={(e) => setTrustpilotCfg({ ...trustpilotCfg, domain: e.target.value })}
                placeholder="akeezo.com"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Public Trustpilot URL</label>
              <input
                type="url"
                value={trustpilotCfg.profileUrl || ""}
                onChange={(e) => setTrustpilotCfg({ ...trustpilotCfg, profileUrl: e.target.value })}
                placeholder="https://www.trustpilot.com/evaluate/akeezo.com"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg focus:border-[#007A6C] focus:outline-none"
              />
            </div>
          </div>

          {(trustpilotCfg.lastError || integrationStatus.trustpilotLastError) && (
            <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
              <strong>Last error:</strong>{" "}
              {trustpilotCfg.lastError || integrationStatus.trustpilotLastError}
            </div>
          )}
        </div>
      </div>

      {/* Synced Live Reviews Snapshot (Read-only preview when synced) */}
      {syncedTestimonials.length > 0 && (
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3 space-y-2">
          <div className="text-[11px] font-bold text-emerald-900">
            Cached Live Synced Reviews ({syncedTestimonials.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {syncedTestimonials.slice(0, 4).map((rev) => (
              <div key={rev.id} className="bg-white rounded-lg border border-emerald-200/80 p-2.5 text-[11px]">
                <div className="flex items-center justify-between font-bold text-slate-800">
                  <span>{rev.authorName}</span>
                  <span className="text-amber-600">{rev.rating}★ ({rev.sourceLabel})</span>
                </div>
                <p className="text-slate-600 line-clamp-2 mt-1">&ldquo;{rev.quote}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Fallback / Override Metrics */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="text-xs font-bold text-slate-900">
          Fallback / Manual Widget Metrics &amp; Worldwide Summary
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Google Rating</label>
            <input
              type="text"
              value={manualSummary.googleRating ?? "4.8"}
              onChange={(e) => updateManualSummary({ googleRating: e.target.value })}
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Google Review Count</label>
            <input
              type="number"
              min={0}
              value={manualSummary.googleReviewCount ?? 0}
              onChange={(e) =>
                updateManualSummary({ googleReviewCount: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Trustpilot Rating</label>
            <input
              type="text"
              value={manualSummary.trustpilotRating ?? "4.2"}
              onChange={(e) => updateManualSummary({ trustpilotRating: e.target.value })}
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Trustpilot Review Count</label>
            <input
              type="number"
              min={0}
              value={manualSummary.trustpilotReviewCount ?? 0}
              onChange={(e) =>
                updateManualSummary({ trustpilotReviewCount: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Patients Worldwide Heading</label>
            <input
              type="text"
              value={manualSummary.patientsWorldwideLabel ?? "Global Care"}
              onChange={(e) => updateManualSummary({ patientsWorldwideLabel: e.target.value })}
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Countries Strip</label>
            <input
              type="text"
              value={manualSummary.patientsCountriesLabel ?? "US • UK • DE • AU"}
              onChange={(e) => updateManualSummary({ patientsCountriesLabel: e.target.value })}
              className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 mb-1">Google Public Link</label>
            <div className="flex items-center gap-1">
              <input
                type="url"
                value={manualSummary.googleProfileUrl ?? ""}
                onChange={(e) => updateManualSummary({ googleProfileUrl: e.target.value })}
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg"
              />
              {manualSummary.googleProfileUrl && (
                <a
                  href={manualSummary.googleProfileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 text-slate-500 hover:text-[#007A6C]"
                  title="Open Google Reviews"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Manual Testimonials CRUD */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-slate-900">
              Manual Testimonials ({manualTestimonials.length})
            </div>
            <p className="text-[11px] text-slate-500">
              Feed verified patient testimonials directly here. Used immediately in Manual mode or whenever Google Reviews / Trustpilot integrations are broken or unconfigured.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddManualTestimonial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#FF6B00] hover:bg-[#E05E00] rounded-xl shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Manual Testimonial</span>
          </button>
        </div>

        {manualTestimonials.length === 0 ? (
          <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
            No manual testimonials added yet. Click <strong>Add Manual Testimonial</strong> above to curate real patient testimonials when live review APIs are not connected or broken.
          </div>
        ) : (
          <div className="space-y-3">
            {manualTestimonials.map((item, idx) => (
              <div
                key={item.id || idx}
                className={`p-3.5 rounded-xl border space-y-2.5 ${
                  item.active !== false
                    ? "bg-slate-50/70 border-slate-200"
                    : "bg-slate-100/60 border-slate-200 opacity-70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span>#{idx + 1}</span>
                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(item.featured)}
                        onChange={(e) => updateManualItem(idx, { featured: e.target.checked })}
                        className="rounded text-[#FF6B00]"
                      />
                      <span>Center Highlight Card</span>
                    </label>
                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.active !== false}
                        onChange={(e) => updateManualItem(idx, { active: e.target.checked })}
                        className="rounded text-[#007A6C]"
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveManualItem(idx, -1)}
                      className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === manualTestimonials.length - 1}
                      onClick={() => moveManualItem(idx, 1)}
                      className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeManualItem(idx)}
                      className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                      title="Delete Testimonial"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Patient / Author Name</label>
                    <input
                      type="text"
                      value={item.authorName}
                      onChange={(e) => updateManualItem(idx, { authorName: e.target.value })}
                      placeholder="e.g. Sarah Jenkins"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Location / Treatment</label>
                    <input
                      type="text"
                      value={item.authorRoleOrLocation}
                      onChange={(e) => updateManualItem(idx, { authorRoleOrLocation: e.target.value })}
                      placeholder="e.g. United Kingdom • Cardiac Care"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Source Platform</label>
                    <select
                      value={item.source || "manual"}
                      onChange={(e) =>
                        updateManualItem(idx, {
                          source: e.target.value as "google" | "trustpilot" | "manual",
                        })
                      }
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="google">Google Review</option>
                      <option value="trustpilot">Trustpilot Review</option>
                      <option value="manual">Verified Patient (Manual)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Rating (1–5 Stars)</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => updateManualItem(idx, { rating: star })}
                          className="p-1 cursor-pointer"
                          title={`${star} Stars`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= (item.rating || 5)
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Avatar Image URL</label>
                    <input
                      type="text"
                      value={item.avatarUrl}
                      onChange={(e) => updateManualItem(idx, { avatarUrl: e.target.value })}
                      placeholder="/images/placeholder.svg"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1 mt-1">
                      {AVATAR_PRESETS.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => updateManualItem(idx, { avatarUrl: preset.url })}
                          className={`text-[10px] px-1.5 py-0.5 rounded border cursor-pointer ${
                            item.avatarUrl === preset.url
                              ? "bg-[#007A6C] text-white border-[#007A6C]"
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Date Label (optional)</label>
                    <input
                      type="text"
                      value={item.dateLabel || ""}
                      onChange={(e) => updateManualItem(idx, { dateLabel: e.target.value })}
                      placeholder="e.g. Oct 2026"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Testimonial Quote</label>
                  <textarea
                    rows={2}
                    value={item.quote}
                    onChange={(e) => updateManualItem(idx, { quote: e.target.value })}
                    placeholder="Enter the verified patient review text..."
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
