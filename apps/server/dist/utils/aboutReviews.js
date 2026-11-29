import mongoose from "mongoose";
import { ContentRevision, Page, SiteSettings } from "../db/models/index.js";
const DEFAULT_GOOGLE_PROFILE_URL = "https://g.page/r/CdcHj8nzvnyEEBM/review";
const DEFAULT_TRUSTPILOT_PROFILE_URL = "https://www.trustpilot.com/evaluate/akeezo.com";
function sanitizeUrl(url, fallback = "") {
    const cleaned = (url || "").trim();
    if (!cleaned)
        return fallback;
    if (cleaned.toLowerCase().includes("curemeabroad.com"))
        return fallback;
    return cleaned;
}
function buildBreakdownFromReviews(reviews) {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
        const rounded = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
        counts[rounded] = (counts[rounded] || 0) + 1;
    }
    const total = reviews.length || 1;
    return [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        count: counts[stars] || 0,
        percentage: reviews.length > 0 ? Math.round(((counts[stars] || 0) / total) * 100) : 0,
    }));
}
export async function fetchGooglePlaceReviews(config) {
    const startedAt = Date.now();
    const syncedAt = new Date().toISOString();
    const placeId = (config?.placeId || process.env.GOOGLE_PLACE_ID || "").trim();
    const apiKey = (config?.apiKey || process.env.GOOGLE_PLACES_API_KEY || "").trim();
    const fallbackProfileUrl = sanitizeUrl(config?.profileUrl, DEFAULT_GOOGLE_PROFILE_URL);
    if (!placeId || !apiKey) {
        return {
            ok: false,
            status: "unconfigured",
            reviews: [],
            profileUrl: fallbackProfileUrl,
            error: !placeId && !apiKey
                ? "Missing Google Place ID and Places API key."
                : !placeId
                    ? "Missing Google Place ID."
                    : "Missing Google Places API key.",
            latencyMs: Date.now() - startedAt,
            syncedAt,
        };
    }
    try {
        // Attempt Places API (New) first
        const v1Url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?fields=id,rating,userRatingCount,googleMapsUri,reviews`;
        const v1Res = await fetch(v1Url, {
            method: "GET",
            headers: {
                "X-Goog-Api-Key": apiKey,
                Accept: "application/json",
            },
            signal: AbortSignal.timeout(8000),
        });
        if (v1Res.ok) {
            const payload = (await v1Res.json());
            const rawReviews = Array.isArray(payload.reviews) ? payload.reviews : [];
            const mapped = rawReviews
                .map((rev, idx) => {
                const quote = String(rev?.originalText?.text || rev?.text?.text || "").trim();
                if (!quote)
                    return null;
                return {
                    id: `google_${idx}_${Date.now()}`,
                    authorName: String(rev?.authorAttribution?.displayName || "Google Reviewer").trim(),
                    authorRoleOrLocation: "Verified Google Review",
                    avatarUrl: sanitizeUrl(rev?.authorAttribution?.photoUri, "/images/placeholder.svg"),
                    rating: Math.min(5, Math.max(1, Number(rev?.rating) || 5)),
                    quote,
                    source: "google",
                    sourceLabel: "Google Review",
                    dateLabel: rev?.relativePublishTimeDescription ? String(rev.relativePublishTimeDescription) : undefined,
                    featured: idx === 0,
                    active: true,
                    order: idx,
                };
            })
                .filter((x) => x !== null);
            const ratingNum = Number(payload.rating);
            return {
                ok: true,
                status: "connected",
                rating: Number.isFinite(ratingNum) ? ratingNum.toFixed(1) : undefined,
                reviewCount: Number(payload.userRatingCount) || mapped.length,
                profileUrl: sanitizeUrl(payload.googleMapsUri, fallbackProfileUrl),
                breakdown: buildBreakdownFromReviews(mapped),
                reviews: mapped,
                latencyMs: Date.now() - startedAt,
                syncedAt,
            };
        }
        // Fallback to Legacy Google Place Details API if New Places API isn't enabled on this key
        const v1Text = await v1Res.text().catch(() => "");
        if (v1Res.status === 400 || v1Res.status === 403) {
            const legacyUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=rating,user_ratings_total,reviews,url&key=${encodeURIComponent(apiKey)}`;
            const legacyRes = await fetch(legacyUrl, {
                method: "GET",
                signal: AbortSignal.timeout(8000),
            });
            if (legacyRes.ok) {
                const legacyData = (await legacyRes.json());
                if (legacyData.status === "OK" && legacyData.result) {
                    const r = legacyData.result;
                    const rawReviews = Array.isArray(r.reviews) ? r.reviews : [];
                    const mapped = rawReviews
                        .map((rev, idx) => {
                        const quote = String(rev?.text || "").trim();
                        if (!quote)
                            return null;
                        return {
                            id: `google_legacy_${idx}_${Date.now()}`,
                            authorName: String(rev?.author_name || "Google Reviewer").trim(),
                            authorRoleOrLocation: "Verified Google Review",
                            avatarUrl: sanitizeUrl(rev?.profile_photo_url, "/images/placeholder.svg"),
                            rating: Math.min(5, Math.max(1, Number(rev?.rating) || 5)),
                            quote,
                            source: "google",
                            sourceLabel: "Google Review",
                            dateLabel: rev?.relative_time_description ? String(rev.relative_time_description) : undefined,
                            featured: idx === 0,
                            active: true,
                            order: idx,
                        };
                    })
                        .filter((x) => x !== null);
                    const ratingNum = Number(r.rating);
                    return {
                        ok: true,
                        status: "connected",
                        rating: Number.isFinite(ratingNum) ? ratingNum.toFixed(1) : undefined,
                        reviewCount: Number(r.user_ratings_total) || mapped.length,
                        profileUrl: sanitizeUrl(r.url, fallbackProfileUrl),
                        breakdown: buildBreakdownFromReviews(mapped),
                        reviews: mapped,
                        latencyMs: Date.now() - startedAt,
                        syncedAt,
                    };
                }
                return {
                    ok: false,
                    status: "error",
                    profileUrl: fallbackProfileUrl,
                    reviews: [],
                    error: `Google Places rejected request (${legacyData.status || legacyRes.status}): ${legacyData.error_message || "Check Place ID and API key."}`,
                    latencyMs: Date.now() - startedAt,
                    syncedAt,
                };
            }
        }
        return {
            ok: false,
            status: "error",
            profileUrl: fallbackProfileUrl,
            reviews: [],
            error: `Google Places HTTP ${v1Res.status}${v1Text ? `: ${v1Text.slice(0, 180)}` : ""}`,
            latencyMs: Date.now() - startedAt,
            syncedAt,
        };
    }
    catch (err) {
        return {
            ok: false,
            status: "error",
            profileUrl: fallbackProfileUrl,
            reviews: [],
            error: err?.message || "Network error reaching Google Places API.",
            latencyMs: Date.now() - startedAt,
            syncedAt,
        };
    }
}
export async function fetchTrustpilotReviews(config) {
    const startedAt = Date.now();
    const syncedAt = new Date().toISOString();
    let businessUnitId = (config?.businessUnitId || process.env.TRUSTPILOT_BUSINESS_UNIT_ID || "").trim();
    const domain = (config?.domain || "akeezo.com").trim();
    const apiKey = (config?.apiKey || process.env.TRUSTPILOT_API_KEY || "").trim();
    const fallbackProfileUrl = sanitizeUrl(config?.profileUrl, domain ? `https://www.trustpilot.com/evaluate/${encodeURIComponent(domain)}` : DEFAULT_TRUSTPILOT_PROFILE_URL);
    if (!apiKey || (!businessUnitId && !domain)) {
        return {
            ok: false,
            status: "unconfigured",
            profileUrl: fallbackProfileUrl,
            reviews: [],
            error: !apiKey
                ? "Missing Trustpilot API key."
                : "Missing Trustpilot Business Unit ID or domain.",
            latencyMs: Date.now() - startedAt,
            syncedAt,
        };
    }
    try {
        if (!businessUnitId && domain) {
            const findRes = await fetch(`https://api.trustpilot.com/v1/business-units/find?name=${encodeURIComponent(domain)}`, {
                method: "GET",
                headers: { apikey: apiKey, Accept: "application/json" },
                signal: AbortSignal.timeout(8000),
            });
            if (!findRes.ok) {
                const msg = await findRes.text().catch(() => "");
                return {
                    ok: false,
                    status: "error",
                    profileUrl: fallbackProfileUrl,
                    reviews: [],
                    error: `Trustpilot unit lookup HTTP ${findRes.status}${msg ? `: ${msg.slice(0, 160)}` : ""}`,
                    latencyMs: Date.now() - startedAt,
                    syncedAt,
                };
            }
            const findJson = (await findRes.json());
            businessUnitId = String(findJson?.id || "").trim();
            if (!businessUnitId) {
                return {
                    ok: false,
                    status: "error",
                    profileUrl: fallbackProfileUrl,
                    reviews: [],
                    error: `Could not resolve Trustpilot Business Unit for domain "${domain}".`,
                    latencyMs: Date.now() - startedAt,
                    syncedAt,
                };
            }
        }
        const [summaryRes, reviewsRes] = await Promise.all([
            fetch(`https://api.trustpilot.com/v1/business-units/${encodeURIComponent(businessUnitId)}`, {
                method: "GET",
                headers: { apikey: apiKey, Accept: "application/json" },
                signal: AbortSignal.timeout(8000),
            }),
            fetch(`https://api.trustpilot.com/v1/business-units/${encodeURIComponent(businessUnitId)}/reviews?perPage=10`, {
                method: "GET",
                headers: { apikey: apiKey, Accept: "application/json" },
                signal: AbortSignal.timeout(8000),
            }),
        ]);
        if (!summaryRes.ok && !reviewsRes.ok) {
            const msg = await summaryRes.text().catch(() => "");
            return {
                ok: false,
                status: "error",
                profileUrl: fallbackProfileUrl,
                reviews: [],
                error: `Trustpilot API HTTP ${summaryRes.status}${msg ? `: ${msg.slice(0, 160)}` : ""}`,
                latencyMs: Date.now() - startedAt,
                syncedAt,
            };
        }
        const summaryJson = summaryRes.ok ? (await summaryRes.json()) : {};
        const reviewsJson = reviewsRes.ok ? (await reviewsRes.json()) : {};
        const rawReviews = Array.isArray(reviewsJson?.reviews) ? reviewsJson.reviews : [];
        const mapped = rawReviews
            .map((rev, idx) => {
            const quote = String(rev?.text || rev?.title || "").trim();
            if (!quote)
                return null;
            return {
                id: `trustpilot_${rev?.id || idx}_${Date.now()}`,
                authorName: String(rev?.consumer?.displayName || "Trustpilot Reviewer").trim(),
                authorRoleOrLocation: "Verified Trustpilot Review",
                avatarUrl: "/images/placeholder.svg",
                rating: Math.min(5, Math.max(1, Number(rev?.stars) || 5)),
                quote,
                source: "trustpilot",
                sourceLabel: "Trustpilot Review",
                dateLabel: rev?.createdAt ? String(rev.createdAt).slice(0, 10) : undefined,
                featured: false,
                active: true,
                order: idx,
            };
        })
            .filter((x) => x !== null);
        const trustScoreNum = Number(summaryJson?.score?.trustScore);
        const totalReviews = Number(summaryJson?.numberOfReviews?.total) || mapped.length;
        return {
            ok: true,
            status: "connected",
            rating: Number.isFinite(trustScoreNum) ? trustScoreNum.toFixed(1) : undefined,
            reviewCount: totalReviews,
            profileUrl: fallbackProfileUrl,
            reviews: mapped,
            latencyMs: Date.now() - startedAt,
            syncedAt,
        };
    }
    catch (err) {
        return {
            ok: false,
            status: "error",
            profileUrl: fallbackProfileUrl,
            reviews: [],
            error: err?.message || "Network error reaching Trustpilot API.",
            latencyMs: Date.now() - startedAt,
            syncedAt,
        };
    }
}
export function normalizeTestimonialList(list) {
    if (!Array.isArray(list))
        return [];
    return list
        .filter((item) => item && typeof item === "object" && String(item.quote || "").trim().length > 0)
        .map((item, idx) => ({
        id: String(item.id || `review_${idx}`),
        authorName: String(item.authorName || "Verified Patient").trim(),
        authorRoleOrLocation: String(item.authorRoleOrLocation || "Verified Patient").trim(),
        avatarUrl: sanitizeUrl(item.avatarUrl, "/images/placeholder.svg"),
        rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
        quote: String(item.quote).trim(),
        source: item.source === "google" || item.source === "trustpilot" ? item.source : "manual",
        sourceLabel: String(item.sourceLabel ||
            (item.source === "google"
                ? "Google Review"
                : item.source === "trustpilot"
                    ? "Trustpilot Review"
                    : "Verified Patient")).trim(),
        dateLabel: item.dateLabel ? String(item.dateLabel).trim() : undefined,
        featured: Boolean(item.featured),
        active: item.active !== false,
        order: typeof item.order === "number" ? item.order : idx,
    }))
        .sort((a, b) => a.order - b.order);
}
/**
 * Resolves the public-safe Section 5 testimonials & review platform widgets payload.
 * Never embeds API keys/secrets. Uses live synced reviews when connected & healthy,
 * automatically falling back to Admin-curated manual testimonials when broken/unconfigured/manual.
 */
export function resolveAboutReviews(aboutPayload, siteSettingsDoc) {
    const stored = (aboutPayload?.reviewsSection || {});
    const stats = (aboutPayload?.stats || {});
    const integrations = (siteSettingsDoc?.integrations || {});
    const gCfg = integrations.googleReviews || {};
    const tCfg = integrations.trustpilot || {};
    const activeSourceMode = stored.activeSourceMode === "manual" ? "manual" : "auto";
    const fallbackWhenBroken = stored.fallbackWhenBroken !== false;
    const manualTestimonials = normalizeTestimonialList(stored.manualTestimonials);
    const syncedTestimonials = normalizeTestimonialList(stored.syncedTestimonials);
    const manualSummary = {
        googleRating: String(stored.manualSummary?.googleRating || stats.googleRating || "4.8"),
        googleReviewCount: Number(stored.manualSummary?.googleReviewCount) || 0,
        googleProfileUrl: sanitizeUrl(stored.manualSummary?.googleProfileUrl || gCfg.profileUrl || stats.googleReviewUrl, DEFAULT_GOOGLE_PROFILE_URL),
        googleBreakdown: Array.isArray(stored.manualSummary?.googleBreakdown)
            ? stored.manualSummary.googleBreakdown
            : [],
        trustpilotRating: String(stored.manualSummary?.trustpilotRating || stats.trustScore || "4.2"),
        trustpilotReviewCount: Number(stored.manualSummary?.trustpilotReviewCount) || 0,
        trustpilotProfileUrl: sanitizeUrl(stored.manualSummary?.trustpilotProfileUrl || tCfg.profileUrl || stats.trustpilotUrl, DEFAULT_TRUSTPILOT_PROFILE_URL),
        patientsWorldwideLabel: String(stored.manualSummary?.patientsWorldwideLabel || "Global Care"),
        patientsCountriesLabel: String(stored.manualSummary?.patientsCountriesLabel || "US • UK • DE • AU"),
        patientsWorldwideQuote: String(stored.manualSummary?.patientsWorldwideQuote || ""),
    };
    const syncedSummary = stored.syncedSummary
        ? {
            googleRating: String(stored.syncedSummary.googleRating || manualSummary.googleRating),
            googleReviewCount: Number(stored.syncedSummary.googleReviewCount) || 0,
            googleProfileUrl: sanitizeUrl(stored.syncedSummary.googleProfileUrl || gCfg.profileUrl, manualSummary.googleProfileUrl),
            googleBreakdown: Array.isArray(stored.syncedSummary.googleBreakdown)
                ? stored.syncedSummary.googleBreakdown
                : [],
            trustpilotRating: String(stored.syncedSummary.trustpilotRating || manualSummary.trustpilotRating),
            trustpilotReviewCount: Number(stored.syncedSummary.trustpilotReviewCount) || 0,
            trustpilotProfileUrl: sanitizeUrl(stored.syncedSummary.trustpilotProfileUrl || tCfg.profileUrl, manualSummary.trustpilotProfileUrl),
            patientsWorldwideLabel: manualSummary.patientsWorldwideLabel,
            patientsCountriesLabel: manualSummary.patientsCountriesLabel,
            patientsWorldwideQuote: manualSummary.patientsWorldwideQuote,
        }
        : undefined;
    const googleStatus = activeSourceMode === "manual" || gCfg.mode === "manual_only"
        ? "manual"
        : gCfg.status ||
            stored.integrationStatus?.googleStatus ||
            "unconfigured";
    const trustpilotStatus = activeSourceMode === "manual" || tCfg.mode === "manual_only"
        ? "manual"
        : tCfg.status ||
            stored.integrationStatus?.trustpilotStatus ||
            "unconfigured";
    const syncedGoogleReviews = syncedTestimonials.filter((r) => r.active !== false && r.source === "google");
    const syncedTrustpilotReviews = syncedTestimonials.filter((r) => r.active !== false && r.source === "trustpilot");
    const activeManualReviews = manualTestimonials.filter((r) => r.active !== false);
    const googleLiveHealthy = activeSourceMode === "auto" &&
        gCfg.mode !== "manual_only" &&
        googleStatus === "connected" &&
        syncedGoogleReviews.length > 0;
    const trustpilotLiveHealthy = activeSourceMode === "auto" &&
        tCfg.mode !== "manual_only" &&
        trustpilotStatus === "connected" &&
        syncedTrustpilotReviews.length > 0;
    let resolvedTestimonials = [];
    if (activeSourceMode === "manual") {
        resolvedTestimonials = activeManualReviews;
    }
    else if (googleLiveHealthy && trustpilotLiveHealthy) {
        resolvedTestimonials = [...syncedGoogleReviews, ...syncedTrustpilotReviews];
    }
    else if (googleLiveHealthy || trustpilotLiveHealthy) {
        const liveParts = [
            ...(googleLiveHealthy ? syncedGoogleReviews : []),
            ...(trustpilotLiveHealthy ? syncedTrustpilotReviews : []),
        ];
        resolvedTestimonials =
            fallbackWhenBroken && activeManualReviews.length > 0
                ? [...liveParts, ...activeManualReviews]
                : liveParts;
    }
    else {
        resolvedTestimonials = fallbackWhenBroken ? activeManualReviews : [];
    }
    const resolvedFrom = googleLiveHealthy && trustpilotLiveHealthy
        ? "live"
        : googleLiveHealthy || trustpilotLiveHealthy
            ? activeManualReviews.length > 0 && fallbackWhenBroken
                ? "hybrid"
                : "live"
            : "manual";
    const usingFallback = resolvedFrom !== "live";
    const googleBreakdown = googleLiveHealthy && syncedSummary?.googleBreakdown && syncedSummary.googleBreakdown.length > 0
        ? syncedSummary.googleBreakdown
        : manualSummary.googleBreakdown.length > 0
            ? manualSummary.googleBreakdown
            : resolvedTestimonials.length > 0
                ? buildBreakdownFromReviews(resolvedTestimonials)
                : [];
    const resolvedSummary = {
        googleRating: googleLiveHealthy && syncedSummary?.googleRating
            ? syncedSummary.googleRating
            : manualSummary.googleRating,
        googleReviewCount: googleLiveHealthy && syncedSummary?.googleReviewCount !== undefined
            ? syncedSummary.googleReviewCount
            : manualSummary.googleReviewCount,
        googleProfileUrl: sanitizeUrl((googleLiveHealthy ? syncedSummary?.googleProfileUrl : undefined) ||
            manualSummary.googleProfileUrl, DEFAULT_GOOGLE_PROFILE_URL),
        googleBreakdown,
        trustpilotRating: trustpilotLiveHealthy && syncedSummary?.trustpilotRating
            ? syncedSummary.trustpilotRating
            : manualSummary.trustpilotRating,
        trustpilotReviewCount: trustpilotLiveHealthy && syncedSummary?.trustpilotReviewCount !== undefined
            ? syncedSummary.trustpilotReviewCount
            : manualSummary.trustpilotReviewCount,
        trustpilotProfileUrl: sanitizeUrl((trustpilotLiveHealthy ? syncedSummary?.trustpilotProfileUrl : undefined) ||
            manualSummary.trustpilotProfileUrl, DEFAULT_TRUSTPILOT_PROFILE_URL),
        patientsWorldwideLabel: manualSummary.patientsWorldwideLabel,
        patientsCountriesLabel: manualSummary.patientsCountriesLabel,
        patientsWorldwideQuote: manualSummary.patientsWorldwideQuote,
    };
    const integrationStatus = {
        googleStatus,
        googleLastSyncedAt: gCfg.lastSyncedAt || stored.integrationStatus?.googleLastSyncedAt,
        googleLastError: gCfg.lastError || stored.integrationStatus?.googleLastError,
        trustpilotStatus,
        trustpilotLastSyncedAt: tCfg.lastSyncedAt || stored.integrationStatus?.trustpilotLastSyncedAt,
        trustpilotLastError: tCfg.lastError || stored.integrationStatus?.trustpilotLastError,
        usingFallback,
        resolvedFrom,
    };
    return {
        sectionHeading: stored.sectionHeading || "Testimonial",
        sectionSubheading: stored.sectionSubheading || "Social Proof & Reviews Widgets",
        activeSourceMode,
        fallbackWhenBroken,
        manualSummary,
        manualTestimonials,
        syncedSummary,
        syncedTestimonials,
        integrationStatus,
        resolvedSummary,
        resolvedTestimonials,
    };
}
export async function syncAboutReviewsFromProviders(options) {
    const providers = options?.providers || ["google", "trustpilot"];
    const shouldSyncGoogle = providers.includes("google");
    const shouldSyncTrustpilot = providers.includes("trustpilot");
    let settingsDoc = null;
    if (mongoose.connection.readyState === 1) {
        settingsDoc =
            (await SiteSettings.findOne({ environment: "development" })) ||
                (await SiteSettings.findOne());
    }
    const storedGoogle = settingsDoc?.integrations?.googleReviews || {};
    const storedTrustpilot = settingsDoc?.integrations?.trustpilot || {};
    const googleConfig = {
        placeId: options?.overrideGoogle?.placeId ?? storedGoogle.placeId,
        apiKey: options?.overrideGoogle?.apiKey && !options.overrideGoogle.apiKey.includes("•")
            ? options.overrideGoogle.apiKey
            : storedGoogle.apiKey,
        profileUrl: options?.overrideGoogle?.profileUrl ?? storedGoogle.profileUrl,
    };
    const trustpilotConfig = {
        businessUnitId: options?.overrideTrustpilot?.businessUnitId ?? storedTrustpilot.businessUnitId,
        domain: options?.overrideTrustpilot?.domain ?? storedTrustpilot.domain,
        apiKey: options?.overrideTrustpilot?.apiKey && !options.overrideTrustpilot.apiKey.includes("•")
            ? options.overrideTrustpilot.apiKey
            : storedTrustpilot.apiKey,
        profileUrl: options?.overrideTrustpilot?.profileUrl ?? storedTrustpilot.profileUrl,
    };
    const [googleOutcome, trustpilotOutcome] = await Promise.all([
        shouldSyncGoogle ? fetchGooglePlaceReviews(googleConfig) : Promise.resolve(undefined),
        shouldSyncTrustpilot ? fetchTrustpilotReviews(trustpilotConfig) : Promise.resolve(undefined),
    ]);
    if (options?.persist !== false && mongoose.connection.readyState === 1) {
        // 1. Update SiteSettings connection health & timestamps (only overwrite credentials if explicitly provided without bullets)
        if (settingsDoc) {
            const updates = {};
            if (googleOutcome) {
                updates["integrations.googleReviews.status"] = googleOutcome.status;
                updates["integrations.googleReviews.lastSyncedAt"] = googleOutcome.syncedAt;
                updates["integrations.googleReviews.lastError"] = googleOutcome.error || "";
                if (options?.overrideGoogle?.placeId !== undefined) {
                    updates["integrations.googleReviews.placeId"] = googleConfig.placeId;
                }
                if (options?.overrideGoogle?.profileUrl !== undefined) {
                    updates["integrations.googleReviews.profileUrl"] = googleConfig.profileUrl;
                }
                if (options?.overrideGoogle?.apiKey && !options.overrideGoogle.apiKey.includes("•")) {
                    updates["integrations.googleReviews.apiKey"] = googleConfig.apiKey;
                }
            }
            if (trustpilotOutcome) {
                updates["integrations.trustpilot.status"] = trustpilotOutcome.status;
                updates["integrations.trustpilot.lastSyncedAt"] = trustpilotOutcome.syncedAt;
                updates["integrations.trustpilot.lastError"] = trustpilotOutcome.error || "";
                if (options?.overrideTrustpilot?.businessUnitId !== undefined) {
                    updates["integrations.trustpilot.businessUnitId"] = trustpilotConfig.businessUnitId;
                }
                if (options?.overrideTrustpilot?.domain !== undefined) {
                    updates["integrations.trustpilot.domain"] = trustpilotConfig.domain;
                }
                if (options?.overrideTrustpilot?.profileUrl !== undefined) {
                    updates["integrations.trustpilot.profileUrl"] = trustpilotConfig.profileUrl;
                }
                if (options?.overrideTrustpilot?.apiKey &&
                    !options.overrideTrustpilot.apiKey.includes("•")) {
                    updates["integrations.trustpilot.apiKey"] = trustpilotConfig.apiKey;
                }
            }
            if (Object.keys(updates).length > 0) {
                await SiteSettings.updateOne({ _id: settingsDoc._id }, { $set: updates });
                settingsDoc = await SiteSettings.findById(settingsDoc._id).lean();
            }
        }
        // 2. Persist synced reviews into About page active revision while preserving manual testimonials
        const aboutPage = await Page.findOne({ slug: "about", locale: "en" }).lean();
        const revId = aboutPage?.publishedRevisionId || aboutPage?.draftRevisionId;
        if (revId) {
            const rev = await ContentRevision.findById(revId).lean();
            const existingPayload = (rev?.payload || {});
            const existingSection = (existingPayload.reviewsSection || {});
            const existingSyncedList = normalizeTestimonialList(existingSection.syncedTestimonials);
            const nextSyncedList = [
                ...(googleOutcome
                    ? googleOutcome.ok
                        ? googleOutcome.reviews
                        : existingSyncedList.filter((r) => r.source === "google")
                    : existingSyncedList.filter((r) => r.source === "google")),
                ...(trustpilotOutcome
                    ? trustpilotOutcome.ok
                        ? trustpilotOutcome.reviews
                        : existingSyncedList.filter((r) => r.source === "trustpilot")
                    : existingSyncedList.filter((r) => r.source === "trustpilot")),
            ];
            const existingSyncedSummary = existingSection.syncedSummary || {};
            const nextSyncedSummary = {
                googleRating: googleOutcome?.ok && googleOutcome.rating
                    ? googleOutcome.rating
                    : existingSyncedSummary.googleRating || "4.8",
                googleReviewCount: googleOutcome?.ok && googleOutcome.reviewCount !== undefined
                    ? googleOutcome.reviewCount
                    : Number(existingSyncedSummary.googleReviewCount) || 0,
                googleProfileUrl: sanitizeUrl((googleOutcome?.ok ? googleOutcome.profileUrl : undefined) ||
                    existingSyncedSummary.googleProfileUrl ||
                    googleConfig.profileUrl, DEFAULT_GOOGLE_PROFILE_URL),
                googleBreakdown: googleOutcome?.ok && googleOutcome.breakdown
                    ? googleOutcome.breakdown
                    : existingSyncedSummary.googleBreakdown || [],
                trustpilotRating: trustpilotOutcome?.ok && trustpilotOutcome.rating
                    ? trustpilotOutcome.rating
                    : existingSyncedSummary.trustpilotRating || "4.2",
                trustpilotReviewCount: trustpilotOutcome?.ok && trustpilotOutcome.reviewCount !== undefined
                    ? trustpilotOutcome.reviewCount
                    : Number(existingSyncedSummary.trustpilotReviewCount) || 0,
                trustpilotProfileUrl: sanitizeUrl((trustpilotOutcome?.ok ? trustpilotOutcome.profileUrl : undefined) ||
                    existingSyncedSummary.trustpilotProfileUrl ||
                    trustpilotConfig.profileUrl, DEFAULT_TRUSTPILOT_PROFILE_URL),
                patientsWorldwideLabel: existingSection.manualSummary?.patientsWorldwideLabel || "Global Care",
                patientsCountriesLabel: existingSection.manualSummary?.patientsCountriesLabel || "US • UK • DE • AU",
                patientsWorldwideQuote: existingSection.manualSummary?.patientsWorldwideQuote || "",
            };
            const nextSectionPayload = {
                ...existingSection,
                syncedSummary: nextSyncedSummary,
                syncedTestimonials: nextSyncedList,
            };
            await ContentRevision.findByIdAndUpdate(revId, {
                $set: {
                    "payload.reviewsSection": nextSectionPayload,
                },
            });
            const resolved = resolveAboutReviews({ ...existingPayload, reviewsSection: nextSectionPayload }, settingsDoc);
            return {
                google: googleOutcome,
                trustpilot: trustpilotOutcome,
                reviewsSection: resolved,
            };
        }
    }
    return {
        google: googleOutcome,
        trustpilot: trustpilotOutcome,
    };
}
