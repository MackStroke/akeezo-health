import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PassThrough } from "node:stream";
import mongoose from "mongoose";
import { RouteEntry, ContentRevision, Page, SiteSettings, ChangelogModel, BlogPostModel, CommunityThreadModel } from "../db/models/index.js";
import { SiteSettingsSchema, DEFAULT_CAROUSEL_SLIDES, generateWebsiteThemeCss, getGoogleFontUrl, getDoctorDetail, getHospitalDetail, CURATED_COMMUNITY_THREADS, getCommunityThreadBySlug, ALL_DESTINATIONS } from "@akeezo/contracts";
import { env } from "../config/env.js";
import { SEED_TREATMENTS } from "../seeds/pageCmsSeedData.js";
import { resolveAboutStats } from "../utils/aboutStats.js";
import { resolveAboutReviews } from "../utils/aboutReviews.js";
import { resolveEnrichedDestinationDetail } from "../utils/destinationEnricher.js";
function getSafePaths() {
    try {
        if (typeof import.meta !== "undefined" && import.meta?.url && import.meta.url.startsWith("file:")) {
            const fn = fileURLToPath(import.meta.url);
            return { filename: fn, dirname: path.dirname(fn) };
        }
    }
    catch { }
    const cwd = typeof process !== "undefined" && process.cwd ? process.cwd() : "/";
    return { filename: path.join(cwd, "index.js"), dirname: cwd };
}
const safePaths = getSafePaths();
const __filename = safePaths.filename;
const __dirname = safePaths.dirname;
function resolveWebRoot(baseDir) {
    const candidates = [
        path.resolve(process.cwd(), "apps/web"),
        path.resolve(process.cwd(), "web"),
        path.resolve(baseDir, "../web"),
        path.resolve(baseDir, "apps/web"),
        path.resolve(baseDir, "../../apps/web"),
        path.resolve(baseDir, "../../../apps/web"),
        path.resolve(baseDir, "../../../web"),
    ];
    for (const c of candidates) {
        if (fsSync.existsSync(c) && fsSync.existsSync(path.join(c, "package.json"))) {
            return c;
        }
    }
    return path.resolve(process.cwd(), "apps/web");
}
const webRoot = resolveWebRoot(__dirname);
let viteDevServer = null;
export async function getViteServer() {
    if (env.NODE_ENV === "production") {
        return null;
    }
    if (!viteDevServer) {
        try {
            const { createServer } = await import("vite");
            viteDevServer = await createServer({
                root: webRoot,
                server: { middlewareMode: true },
                appType: "custom",
                configFile: false
            });
        }
        catch (err) {
            console.warn("[Vite Dev Server] Could not create dev server, falling back to prebuilt bundle:", err);
            return null;
        }
    }
    return viteDevServer;
}
export function toSafeSiteSettings(doc) {
    return SiteSettingsSchema.parse({
        brandName: doc?.brandName || "AKEEZO",
        tagline: doc?.tagline || "Heal In India, Heal By Akeezo",
        legalEntityName: doc?.legalEntityName || "AKEEZO Healthcare Platform Private Limited",
        officeAddress: doc?.officeAddress || doc?.headquartersAddress || "Regus Elegance, Jasola District Centre, New Delhi, India 110025",
        headquartersAddress: doc?.headquartersAddress || "Regus Elegance, Jasola District Centre, New Delhi, India 110025",
        phone: doc?.phone || doc?.emergencyHelpline || "+91 82876 39443",
        careEmail: doc?.careEmail || doc?.contactEmail || "care@akeezo.com",
        medicalEmail: doc?.medicalEmail || "medical@akeezo.com",
        partnershipEmail: doc?.partnershipEmail || "partnership@akeezo.com",
        grievanceEmail: doc?.grievanceEmail || doc?.grievanceOfficer?.email || "grievance@akeezo.com",
        dpoEmail: doc?.dpoEmail || doc?.dpoContact?.email || "dpo@akeezo.com",
        consentEmail: doc?.consentEmail || "consent@akeezo.com",
        supportEmail: doc?.supportEmail || "support@akeezo.com",
        emergencyHelpline: doc?.emergencyHelpline || doc?.phone || "+91 82876 39443",
        whatsappHelpline: doc?.whatsappHelpline || doc?.phone || "+91 82876 39443",
        showTopUtilityBar: doc?.showTopUtilityBar !== false,
        emergencyNotice: doc?.emergencyNotice || "EMERGENCY?",
        contactEmail: doc?.contactEmail || doc?.careEmail || "care@akeezo.com",
        telegramChannel: doc?.telegramChannel || "https://t.me/akeezohealth",
        supportedLocales: doc?.supportedLocales || ["en"],
        primaryColor: doc?.websiteTheme?.primaryColor || doc?.primaryColor || "#00C7BE",
        secondaryColor: doc?.websiteTheme?.secondaryColor || doc?.secondaryColor || "#FF6D1B",
        accentColor: doc?.websiteTheme?.accentColor || doc?.accentColor || "#FF6D1B",
        actionColor: doc?.websiteTheme?.actionColor || doc?.actionColor || "#00736E",
        socialIconColor: doc?.websiteTheme?.socialIconColor || doc?.socialIconColor || doc?.actionColor || "#00736E",
        confidentBannerBgColor: doc?.websiteTheme?.confidentBannerBgColor || doc?.confidentBannerBgColor || doc?.actionColor || "#00736E",
        confidentBannerTextColor: doc?.websiteTheme?.confidentBannerTextColor || doc?.confidentBannerTextColor || "#FFFFFF",
        navActiveColor: doc?.websiteTheme?.navActiveColor || doc?.navActiveColor || doc?.actionColor || "#00736E",
        floatingButtonBgColor: doc?.websiteTheme?.floatingButtonBgColor || doc?.floatingButtonBgColor || doc?.actionColor || "#00736E",
        floatingButtonTextColor: doc?.websiteTheme?.floatingButtonTextColor || doc?.floatingButtonTextColor || "#FFFFFF",
        websiteTheme: doc?.websiteTheme
            ? {
                ...doc.websiteTheme,
                socialIconColor: doc.websiteTheme.socialIconColor || doc.socialIconColor || doc.websiteTheme.actionColor || doc.actionColor || "#00736E",
                confidentBannerBgColor: doc.websiteTheme.confidentBannerBgColor || doc.confidentBannerBgColor || doc.websiteTheme.actionColor || doc.actionColor || "#00736E",
                confidentBannerTextColor: doc.websiteTheme.confidentBannerTextColor || doc.confidentBannerTextColor || "#FFFFFF",
                navActiveColor: doc.websiteTheme.navActiveColor || doc.navActiveColor || doc.websiteTheme.actionColor || doc.actionColor || "#00736E",
                floatingButtonBgColor: doc.websiteTheme.floatingButtonBgColor || doc.floatingButtonBgColor || doc.websiteTheme.actionColor || doc.actionColor || "#00736E",
                floatingButtonTextColor: doc.websiteTheme.floatingButtonTextColor || doc.floatingButtonTextColor || "#FFFFFF"
            }
            : {
                primaryColor: doc?.primaryColor || "#00C7BE",
                secondaryColor: doc?.secondaryColor || "#FF6D1B",
                accentColor: doc?.accentColor || "#FF6D1B",
                actionColor: doc?.actionColor || "#00736E",
                socialIconColor: doc?.socialIconColor || doc?.actionColor || "#00736E",
                confidentBannerBgColor: doc?.confidentBannerBgColor || doc?.actionColor || "#00736E",
                confidentBannerTextColor: doc?.confidentBannerTextColor || "#FFFFFF",
                navActiveColor: doc?.navActiveColor || doc?.actionColor || "#00736E",
                floatingButtonBgColor: doc?.floatingButtonBgColor || doc?.actionColor || "#00736E",
                floatingButtonTextColor: doc?.floatingButtonTextColor || "#FFFFFF"
            },
        adminTheme: doc?.adminTheme || undefined,
        logoVariants: doc?.logoVariants || {
            light: "/logo/logo with tagline-light.svg",
            dark: "/logo/logo with tagline-dark.svg",
            mark: "/logo/favicon.svg"
        },
        grievanceOfficer: doc?.grievanceOfficer || {
            name: "Yogesh Verma",
            designation: "Co-Founder & Chief Operating Officer",
            email: "grievance@akeezo.com",
            helpline: "+91 82876 39443",
            address: "Regus Elegance, Jasola District Centre, New Delhi, India 110025"
        },
        dpoContact: doc?.dpoContact || {
            email: "dpo@akeezo.com",
            address: "AKEEZO Healthcare Platform Private Limited, New Delhi, India 110001"
        },
        socialLinks: doc?.socialLinks,
        integrations: doc?.integrations
            ? {
                googleTagManager: doc.integrations.googleTagManager,
                googleCloud: doc.integrations.googleCloud
                    ? {
                        enabled: Boolean(doc.integrations.googleCloud.enabled),
                        projectId: doc.integrations.googleCloud.projectId,
                        clientEmail: doc.integrations.googleCloud.clientEmail,
                        region: doc.integrations.googleCloud.region,
                        storageBucket: doc.integrations.googleCloud.storageBucket,
                        status: doc.integrations.googleCloud.status,
                    }
                    : undefined,
                metaPixel: doc.integrations.metaPixel,
                googleAnalytics: doc.integrations.googleAnalytics,
                googleAnalyticsId: doc.integrations.googleAnalyticsId,
                // Never expose API keys or masked key prefixes on public SSR/API payloads
                googleReviews: doc.integrations.googleReviews
                    ? {
                        enabled: Boolean(doc.integrations.googleReviews.enabled),
                        placeId: doc.integrations.googleReviews.placeId || "",
                        apiKey: "",
                        apiKeyMasked: "",
                        profileUrl: doc.integrations.googleReviews.profileUrl || "",
                        mode: doc.integrations.googleReviews.mode || "live_with_fallback",
                        status: doc.integrations.googleReviews.status || "unconfigured",
                    }
                    : undefined,
                trustpilot: doc.integrations.trustpilot
                    ? {
                        enabled: Boolean(doc.integrations.trustpilot.enabled),
                        businessUnitId: doc.integrations.trustpilot.businessUnitId || "",
                        domain: doc.integrations.trustpilot.domain || "akeezo.com",
                        apiKey: "",
                        apiKeyMasked: "",
                        profileUrl: doc.integrations.trustpilot.profileUrl || "",
                        mode: doc.integrations.trustpilot.mode || "live_with_fallback",
                        status: doc.integrations.trustpilot.status || "unconfigured",
                    }
                    : undefined,
            }
            : undefined,
        carouselSlides: doc?.carouselSlides && doc.carouselSlides.length > 0 ? doc.carouselSlides : DEFAULT_CAROUSEL_SLIDES,
        directoryDoctors: doc?.directoryDoctors || undefined,
        directoryHospitals: doc?.directoryHospitals || undefined,
        directoryTreatments: doc?.directoryTreatments || undefined,
        directoryDestinations: doc?.directoryDestinations || undefined,
        currencySettings: doc?.currencySettings || undefined
    });
}
export function renderFallback500Html(siteSettings) {
    const phone = siteSettings.phone || "+91 82876 39443";
    const phoneClean = phone.replace(/[^0-9]/g, "");
    const careEmail = siteSettings.careEmail || "care@akeezo.com";
    const legalEntity = siteSettings.legalEntityName || "AKEEZO Healthcare Platform Private Limited";
    const currentYear = new Date().getFullYear();
    const dynamicThemeCss = generateWebsiteThemeCss(siteSettings.websiteTheme);
    const fontUrl = getGoogleFontUrl(siteSettings.websiteTheme?.fontFamily) ||
        getGoogleFontUrl(siteSettings.websiteTheme?.headingFontFamily);
    const fontLinkHtml = fontUrl
        ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  <link rel="stylesheet" href="${fontUrl}" />\n`
        : "";
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Server Error (500) | AKEEZO Healthcare Platform</title>
  <link rel="icon" type="image/svg+xml" href="/logo/favicon.svg" />
${fontLinkHtml}  <style id="akeezo-dynamic-theme">
${dynamicThemeCss}
  </style>
  <style>
    :root { --action: #007a6c; --action-hover: #005f54; --ink: #262626; --ink-muted: #595959; --border: #e2e8f0; --surface-teal: #e6f8f6; --surface-orange: #fff4ec; }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { background-color: #f8fafc; color: var(--ink); min-height: 100vh; display: flex; flex-direction: column; }
    header { height: 72px; background: #ffffff; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: sticky; top: 0; z-index: 50; }
    .header-logo { height: 42px; width: auto; object-fit: contain; }
    main { flex: 1; display: flex; align-items: center; justify-content: center; padding: 48px 16px; }
    .card { background: #ffffff; border: 1px solid var(--border); border-radius: 24px; max-width: 720px; width: 100%; padding: 48px 32px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
    .badge { display: inline-flex; align-items: center; gap: 8px; background: #fef3c7; border: 1px solid #fde68a; color: #92400e; padding: 4px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 24px; }
    .hero-icon { width: 72px; height: 72px; background: #fee2e2; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 32px; color: #dc2626; }
    h1 { font-size: 28px; font-weight: 800; color: var(--ink); margin-bottom: 12px; }
    p { font-size: 15px; color: var(--ink-muted); line-height: 1.6; margin-bottom: 24px; }
    .security-note { background: #f1f5f9; border: 1px solid var(--border); border-radius: 12px; padding: 14px 18px; text-align: left; font-size: 13px; color: var(--ink); margin-bottom: 32px; }
    .btn-group { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-bottom: 36px; }
    .btn { display: inline-flex; align-items: center; justify-content: center; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 700; text-decoration: none; cursor: pointer; transition: all 0.2s; border: none; }
    .btn-primary { background: var(--action); color: #ffffff; }
    .btn-primary:hover { background: var(--action-hover); }
    .btn-outline { background: #ffffff; color: var(--ink); border: 1px solid var(--border); }
    .btn-outline:hover { border-color: var(--action); color: var(--action); background: var(--surface-teal); }
    .btn-orange { background: var(--surface-orange); color: #b54700; border: 1px solid #ffd8bf; }
    .btn-orange:hover { background: #ffe8d9; }
    .contact-box { background: #f8fafc; border: 1px solid var(--border); border-radius: 16px; padding: 20px; text-align: left; display: flex; flex-direction: column; gap: 6px; }
    footer { background: #ffffff; border-top: 1px solid var(--border); padding: 32px 24px; font-size: 13px; color: var(--ink-muted); text-align: center; }
  </style>
</head>
<body>
  <header>
    <a href="/"><img src="/logo/logo with tagline-dark.svg" alt="AKEEZO" class="header-logo" /></a>
    <a href="https://wa.me/${phoneClean}" class="btn btn-outline" style="font-size: 12px; padding: 8px 16px;">💬 24/7 Desk: ${phone}</a>
  </header>

  <main>
    <div class="card">
      <div class="badge">HTTP 500 · System Interruption</div>
      <div class="hero-icon">⚠️</div>
      <h1>Temporary System Interruption</h1>
      <p>Our server encountered a temporary technical issue. Our engineering team has been alerted and is restoring full operations. All patient records, doctor consultation requests, and quotes are securely saved.</p>
      
      <div class="security-note">
        <strong>🔒 Protected Patient Health Information:</strong> Your submitted files and diagnostic data remain encrypted and completely safe in our clinical database.
      </div>

      <div class="btn-group">
        <button onclick="window.location.reload()" class="btn btn-primary">Try Again / Reload</button>
        <a href="/" class="btn btn-outline">Return to Homepage</a>
        <a href="https://wa.me/${phoneClean}?text=Hello%20Akeezo%20Care%20Desk,%20I%20experienced%20a%20500%20server%20error" class="btn btn-orange">WhatsApp 24/7 Desk</a>
      </div>

      <div class="contact-box">
        <div style="font-size: 11px; font-weight: 700; color: var(--action); text-transform: uppercase;">Urgent Medical Inquiries</div>
        <div style="font-size: 14px; font-weight: 700;">Hotline: <a href="tel:${phoneClean}" style="color: var(--action);">${phone}</a> · Care: <a href="mailto:${careEmail}" style="color: var(--ink);">${careEmail}</a></div>
      </div>
    </div>
  </main>

  <footer>
    <p>© ${currentYear} ${legalEntity}. All rights reserved. · Regulated under Indian Clinical Establishments Acts</p>
  </footer>
</body>
</html>`;
}
function escapeHtml(str) {
    if (!str)
        return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
async function getFallbackPageRevision(slug) {
    try {
        const page = await Page.findOne({ slug, locale: "en" }).lean();
        if (!page)
            return null;
        const revId = page.publishedRevisionId || page.draftRevisionId;
        if (!revId)
            return null;
        const revision = await ContentRevision.findById(revId).lean();
        if (!revision)
            return null;
        return {
            payload: revision.payload || {},
            seo: revision.seo
        };
    }
    catch {
        return null;
    }
}
export async function handleSsr(req, res, next) {
    const url = req.originalUrl || req.url;
    // Skip static assets or API routes if any slip through
    if (url.startsWith("/api") ||
        url.startsWith("/@") ||
        url.startsWith("/node_modules") ||
        url.includes(".")) {
        return next();
    }
    try {
        const rawPath = req.path;
        const normalizedPath = rawPath.length > 1 && rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;
        // 1. Fetch SiteSettings
        const settingsDoc = (await SiteSettings.findOne({ environment: env.NODE_ENV }).lean()) ||
            (await SiteSettings.findOne({ environment: "development" }).lean()) ||
            (await SiteSettings.findOne().lean());
        let directoryDoctors = undefined;
        let directoryHospitals = undefined;
        let directoryTreatments = undefined;
        let directoryDestinations = undefined;
        if (mongoose.connection.readyState === 1) {
            try {
                const docPage = await Page.findOne({ slug: "doctors", locale: "en" }).lean();
                if (docPage) {
                    const revId = docPage.publishedRevisionId || docPage.draftRevisionId;
                    if (revId) {
                        const rev = await ContentRevision.findById(revId).lean();
                        const docList = rev?.payload?.doctors;
                        if (Array.isArray(docList) && docList.length > 0) {
                            directoryDoctors = docList.filter((d) => d.active !== false).slice(0, 8).map((d) => ({
                                name: d.name,
                                role: d.role || d.designation || d.specialty || "Medical Specialist",
                                experience: d.experience || (d.experienceYears ? `${d.experienceYears}+ Years Exp` : "15+ Years Exp"),
                                slug: d.slug,
                                hospital: d.hospital,
                                image: d.image
                            }));
                        }
                    }
                }
            }
            catch { }
            try {
                const hospPage = await Page.findOne({ slug: "hospitals", locale: "en" }).lean();
                if (hospPage) {
                    const revId = hospPage.publishedRevisionId || hospPage.draftRevisionId;
                    if (revId) {
                        const rev = await ContentRevision.findById(revId).lean();
                        const hospList = rev?.payload?.hospitals;
                        if (Array.isArray(hospList) && hospList.length > 0) {
                            directoryHospitals = hospList.filter((h) => h.active !== false).slice(0, 8).map((h) => ({
                                name: h.name,
                                location: h.location || h.city || "New Delhi",
                                city: h.city,
                                country: h.country,
                                accreditation: h.accreditationText || (Array.isArray(h.accreditations) && h.accreditations.length > 0 ? `${h.accreditations.join(" / ")} Accredited Quaternary` : "NABH / JCI Accredited Quaternary"),
                                slug: h.slug,
                                image: h.image
                            }));
                        }
                    }
                }
            }
            catch { }
            try {
                const trtPage = await Page.findOne({ slug: "treatments", locale: "en" }).lean();
                if (trtPage) {
                    const revId = trtPage.publishedRevisionId || trtPage.draftRevisionId;
                    if (revId) {
                        const rev = await ContentRevision.findById(revId).lean();
                        const trtList = rev?.payload?.treatments;
                        if (Array.isArray(trtList) && trtList.length > 0) {
                            directoryTreatments = trtList.filter((t) => t.active !== false).slice(0, 8).map((t) => ({
                                name: t.title || t.name,
                                category: t.category || "Speciality",
                                slug: t.slug,
                                avgCostAbroad: t.avgCostAbroad,
                                avgCostHome: t.avgCostHome,
                                recoveryTime: t.recoveryTime,
                                isTopTreatment: Boolean(t.isTopTreatment),
                                image: t.image
                            }));
                        }
                    }
                }
            }
            catch { }
            try {
                const destPage = await Page.findOne({ slug: "destinations", locale: "en" }).lean();
                if (destPage) {
                    const revId = destPage.publishedRevisionId || destPage.draftRevisionId;
                    if (revId) {
                        const rev = await ContentRevision.findById(revId).lean();
                        const destList = rev?.payload?.destinations;
                        if (Array.isArray(destList) && destList.length > 0) {
                            directoryDestinations = destList.filter((d) => d.active !== false).slice(0, 8).map((d) => ({
                                country: d.country || d.name,
                                name: d.country || d.name,
                                cityHighlights: d.cityHighlights,
                                savingsPercentage: d.savingsPercentage,
                                hospitalCount: d.hospitalCount,
                                tagline: d.tagline,
                                slug: d.slug,
                                image: d.image
                            }));
                        }
                    }
                }
            }
            catch { }
        }
        const siteSettings = toSafeSiteSettings({
            ...settingsDoc,
            directoryDoctors,
            directoryHospitals,
            directoryTreatments,
            directoryDestinations
        });
        // 2. Resolve RouteEntry
        const routeEntry = await RouteEntry.findOne({ locale: "en", path: normalizedPath }).lean();
        let dto;
        let statusCode = 200;
        const LEGAL_SEO_MAP = {
            "/privacy": {
                title: "Privacy Policy | AKEEZO Healthcare Platform",
                description: "Learn how AKEEZO protects patient health information (PHI) and clinical records under GDPR, HIPAA, and India DPDP Act 2023."
            },
            "/terms": {
                title: "Terms of Service | AKEEZO Healthcare Platform",
                description: "Terms and conditions governing healthcare discovery, hospital facilitation, and medical travel coordination with AKEEZO."
            },
            "/disclaimer": {
                title: "Medical Disclaimer | AKEEZO Healthcare Platform",
                description: "Critical medical notice outlining AKEEZO's non-clinical facilitation scope, physician independence, and emergency care advisory."
            },
            "/consent": {
                title: "Informed Patient Consent | AKEEZO Healthcare Platform",
                description: "Explicit consent framework for cross-border medical record transmission, hospital referral, and teleconsultation coordination."
            },
            "/refund-policy": {
                title: "Refund Policy & Service Surety | AKEEZO Healthcare Platform",
                description: "Read AKEEZO's 100% Service Surety commitment and transparent refund guidelines for medical travel coordination."
            },
            "/grievance-officer": {
                title: "Grievance Redressal Officer | AKEEZO Healthcare Platform",
                description: "Contact AKEEZO's designated Grievance Officer under the IT Intermediary Rules 2021 and Digital Personal Data Protection Act 2023."
            }
        };
        if (normalizedPath === "/500") {
            statusCode = 500;
            dto = {
                pageKind: "serverError",
                path: "/500",
                locale: "en",
                seo: {
                    title: "500 - Server Error | AKEEZO Healthcare Platform",
                    description: "A temporary system interruption occurred. Our clinical records and patient data remain secure. Contact our 24/7 care desk for assistance.",
                    canonicalPath: "/500",
                    robots: "noindex,nofollow",
                    schemaKind: "WebPage"
                },
                payload: {},
                siteSettings,
                statusCode: 500
            };
        }
        else if (routeEntry) {
            if (routeEntry.redirectTo) {
                res.redirect(routeEntry.statusCode || 301, routeEntry.redirectTo);
                return;
            }
            const revision = routeEntry.publishedRevisionId
                ? await ContentRevision.findById(routeEntry.publishedRevisionId).lean()
                : null;
            const defaultSeo = LEGAL_SEO_MAP[normalizedPath] || {
                title: "AKEEZO | Heal In India, Heal By Akeezo - Medical Tourism & Treatment in India",
                description: "Discover accredited Indian hospitals, consult top doctors, and receive guided care coordination and transparent cost estimates."
            };
            const seo = revision?.seo || {
                title: defaultSeo.title,
                description: defaultSeo.description,
                canonicalPath: normalizedPath,
                robots: "index,follow",
                schemaKind: "MedicalWebPage"
            };
            let resolvedRoutePayload = revision?.payload || {};
            if (routeEntry.pageKind === "about" || normalizedPath === "/about" || normalizedPath === "/about-us") {
                const { stats, liveStats } = await resolveAboutStats(resolvedRoutePayload.stats);
                const mergedAbout = {
                    ...resolvedRoutePayload,
                    stats,
                    liveStats,
                };
                const reviewsSection = resolveAboutReviews(mergedAbout, settingsDoc);
                resolvedRoutePayload = {
                    ...mergedAbout,
                    reviewsSection,
                };
            }
            dto = {
                pageKind: routeEntry.pageKind,
                path: routeEntry.path,
                locale: routeEntry.locale || "en",
                seo,
                payload: resolvedRoutePayload,
                revisionId: revision?._id?.toString(),
                siteSettings,
                statusCode: routeEntry.statusCode || 200
            };
            statusCode = dto.statusCode;
        }
        else if (normalizedPath === "/") {
            statusCode = 200;
            const revData = await getFallbackPageRevision("home");
            dto = {
                pageKind: "home",
                path: "/",
                locale: "en",
                seo: revData?.seo || {
                    title: "AKEEZO | Heal In India, Heal By Akeezo - Medical Tourism & Treatment in India",
                    description: "Discover accredited Indian hospitals, consult top doctors, and receive guided care coordination and transparent cost estimates.",
                    canonicalPath: "/",
                    robots: "index,follow",
                    schemaKind: "MedicalWebPage"
                },
                payload: {
                    headline: "World-Class Medical Care in India, Simplified & Guided",
                    tagline: "Heal In India, Heal By Akeezo",
                    ...(revData?.payload || {})
                },
                siteSettings,
                statusCode: 200
            };
        }
        else if (normalizedPath === "/cost-calculator" || normalizedPath === "/calculator" || normalizedPath === "/cma-planner") {
            statusCode = 200;
            const revData = await getFallbackPageRevision("cost-calculator");
            dto = {
                pageKind: "calculatorLanding",
                path: normalizedPath,
                locale: "en",
                seo: revData?.seo || {
                    title: "Surgery Cost Calculator Tool | Save up to 70% | AKEEZO",
                    description: "Compare surgery costs across top medical destinations and accredited international hospitals. Get transparent estimates and connect with world-class surgeons.",
                    canonicalPath: "/cost-calculator",
                    robots: "index,follow",
                    schemaKind: "MedicalWebPage"
                },
                payload: revData?.payload || {},
                siteSettings,
                statusCode: 200
            };
        }
        else if (normalizedPath === "/treatments" || normalizedPath.startsWith("/treatments/")) {
            const slug = normalizedPath.startsWith("/treatments/")
                ? normalizedPath.replace(/^\/treatments\/?/, "").split("/")[0]
                : "";
            const isDetail = Boolean(slug);
            const revData = await getFallbackPageRevision("treatments");
            const fallbackTreatments = revData?.payload?.treatments &&
                Array.isArray(revData?.payload?.treatments) &&
                revData?.payload?.treatments.length > 0
                ? revData?.payload?.treatments.filter((t) => t.active !== false)
                : SEED_TREATMENTS;
            const TREATMENT_SLUG_ALIASES = {
                "ivf-treatment": "ivf-fertility-treatment",
                "cancer-treatment": "oncology-cancer-care",
                "bariatric-surgery": "bariatric-weight-loss-surgery",
                "obesity-bariatric-surgery": "bariatric-weight-loss-surgery",
                "orthopedics": "orthopedic-surgery",
                "dental": "dental-treatment",
            };
            if (isDetail) {
                const aliasSlug = TREATMENT_SLUG_ALIASES[slug] || slug;
                const treatment = fallbackTreatments.find((t) => t.slug === slug || t.slug === aliasSlug || TREATMENT_SLUG_ALIASES[t.slug] === slug);
                if (treatment) {
                    statusCode = 200;
                    dto = {
                        pageKind: "treatmentDetail",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: `${treatment.title || treatment.name} | Medical Treatment in India | AKEEZO`,
                            description: treatment.description ||
                                `Explore ${treatment.title || treatment.name} in India. Cost savings up to 70%, top accredited hospitals, and experienced surgeons with AKEEZO.`,
                            canonicalPath: `/treatments/${treatment.slug || slug}`,
                            robots: "index,follow",
                            schemaKind: "MedicalWebPage"
                        },
                        payload: {
                            ...(revData?.payload || {}),
                            treatment,
                            slug: treatment.slug || slug,
                            headline: treatment.title || treatment.name,
                            subheadline: treatment.category || "World-class care in India"
                        },
                        siteSettings,
                        statusCode: 200
                    };
                }
                else {
                    statusCode = 404;
                    dto = {
                        pageKind: "notFound",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: "Treatment Not Found | AKEEZO Healthcare Platform",
                            description: "The requested medical treatment could not be located. Explore our comprehensive medical treatments directory.",
                            canonicalPath: "/treatments",
                            robots: "noindex,nofollow",
                            schemaKind: "WebPage"
                        },
                        payload: {},
                        siteSettings,
                        statusCode: 404
                    };
                }
            }
            else {
                statusCode = 200;
                dto = {
                    pageKind: "treatmentDirectory",
                    path: normalizedPath,
                    locale: "en",
                    seo: revData?.seo || {
                        title: "Medical Treatments Worldwide | Find Best Treatment Options | AKEEZO",
                        description: "Discover comprehensive medical treatments worldwide. Compare prices, read reviews, and find accredited international healthcare options with AKEEZO.",
                        canonicalPath: "/treatments",
                        robots: "index,follow",
                        schemaKind: "MedicalWebPage"
                    },
                    payload: {
                        ...(revData?.payload || {}),
                        headline: revData?.payload?.headline || "Find The Best Treatments Worldwide",
                        subheadline: revData?.payload?.subheadline || "World-class care, anywhere in the world.",
                        treatments: fallbackTreatments
                    },
                    siteSettings,
                    statusCode: 200
                };
            }
        }
        else if (normalizedPath === "/hospital" || normalizedPath.startsWith("/hospital/")) {
            const sub = normalizedPath.replace(/^\/hospital\/?/, "");
            res.redirect(301, sub ? `/hospitals/${sub}` : "/hospitals");
            return;
        }
        else if (normalizedPath === "/hospitals" || normalizedPath.startsWith("/hospitals/")) {
            const slug = normalizedPath.startsWith("/hospitals/")
                ? normalizedPath.replace(/^\/hospitals\/?/, "").split("/")[0]
                : "";
            const isDetail = Boolean(slug);
            const revData = await getFallbackPageRevision("hospitals");
            const fallbackHospitals = revData?.payload?.hospitals;
            if (isDetail) {
                const hospital = getHospitalDetail(slug, fallbackHospitals);
                if (hospital) {
                    statusCode = 200;
                    dto = {
                        pageKind: "hospitalDetail",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: `${hospital.name} in ${hospital.city}, ${hospital.country} | Hospital Details | AKEEZO`,
                            description: hospital.summary ||
                                `Explore ${hospital.name} in ${hospital.city}, ${hospital.country}. Compare surgery costs, view accredited facilities, read verified patient reviews, and book free consultations.`,
                            canonicalPath: `/hospitals/${hospital.slug}`,
                            robots: "index,follow",
                            schemaKind: "MedicalWebPage"
                        },
                        payload: {
                            hospital,
                            slug: hospital.slug,
                            headline: hospital.name,
                            subheadline: `${hospital.city}, ${hospital.country}`,
                            breadcrumbs: [
                                { name: "Home", item: "/" },
                                { name: "Hospitals", item: "/hospitals" },
                                { name: hospital.name, item: `/hospitals/${hospital.slug}` }
                            ]
                        },
                        siteSettings,
                        statusCode: 200
                    };
                }
                else {
                    statusCode = 404;
                    dto = {
                        pageKind: "notFound",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: "Hospital Not Found | AKEEZO Healthcare Platform",
                            description: "The requested hospital profile could not be located. Explore our accredited international hospitals directory.",
                            canonicalPath: "/hospitals",
                            robots: "noindex,nofollow",
                            schemaKind: "WebPage"
                        },
                        payload: {},
                        siteSettings,
                        statusCode: 404
                    };
                }
            }
            else {
                statusCode = 200;
                dto = {
                    pageKind: "hospitalDirectory",
                    path: normalizedPath,
                    locale: "en",
                    seo: revData?.seo || {
                        title: "World-Class Hospitals | Personally Matched for You | AKEEZO",
                        description: "Find and compare top accredited hospitals globally. Transparent estimates, verified patient satisfaction ratings, and complete care coordination with AKEEZO.",
                        canonicalPath: "/hospitals",
                        robots: "index,follow",
                        schemaKind: "MedicalWebPage"
                    },
                    payload: {
                        ...(revData?.payload || {}),
                        headline: revData?.payload?.headline || "World-Class Hospitals, Personally Matched for You",
                        subheadline: revData?.payload?.subheadline || "Find the Best Hospitals for Your Treatment, Anywhere in the World",
                        hospitals: revData?.payload?.hospitals || undefined
                    },
                    siteSettings,
                    statusCode: 200
                };
            }
        }
        else if (normalizedPath === "/doctor" || normalizedPath.startsWith("/doctor/")) {
            const sub = normalizedPath.replace(/^\/doctor\/?/, "");
            res.redirect(301, sub ? `/doctors/${sub}` : "/doctors");
            return;
        }
        else if (normalizedPath === "/doctors" || normalizedPath.startsWith("/doctors/")) {
            statusCode = 200;
            const slug = normalizedPath.startsWith("/doctors/")
                ? normalizedPath.replace(/^\/doctors\/?/, "").split("/")[0]
                : "";
            const isDetail = Boolean(slug);
            const revData = await getFallbackPageRevision("doctors");
            const fallbackDoctors = revData?.payload?.doctors;
            if (isDetail) {
                const doctor = getDoctorDetail(slug, fallbackDoctors);
                if (doctor) {
                    dto = {
                        pageKind: "doctorDetail",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: `${doctor.name} | ${doctor.specialty} · ${doctor.hospital} | AKEEZO`,
                            description: `${doctor.name} is a leading ${doctor.specialty} specialist at ${doctor.hospital} with ${doctor.experience} of experience. Read patient reviews, compare procedure costs, and book teleconsultations.`,
                            canonicalPath: `/doctors/${doctor.slug}`,
                            robots: "index,follow",
                            schemaKind: "MedicalWebPage"
                        },
                        payload: {
                            doctor,
                            slug: doctor.slug,
                            headline: doctor.name,
                            subheadline: `${doctor.designation} · ${doctor.hospital}`
                        },
                        siteSettings,
                        statusCode: 200
                    };
                }
                else {
                    // Graceful fallback for non-existent doctor
                    statusCode = 404;
                    dto = {
                        pageKind: "notFound",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: "Doctor Not Found | AKEEZO Healthcare Platform",
                            description: "The requested medical specialist profile could not be located. Explore our accredited international doctors directory.",
                            canonicalPath: "/doctors",
                            robots: "noindex,nofollow",
                            schemaKind: "WebPage"
                        },
                        payload: {},
                        siteSettings,
                        statusCode: 404
                    };
                }
            }
            else {
                dto = {
                    pageKind: "doctorDirectory",
                    path: normalizedPath,
                    locale: "en",
                    seo: revData?.seo || {
                        title: "World-Class Doctors | Find Best Specialists Worldwide | AKEEZO",
                        description: "Search, compare, and connect with premier surgeons and medical specialists globally. Direct hospital pricing, accredited experts, and free assistance.",
                        canonicalPath: "/doctors",
                        robots: "index,follow",
                        schemaKind: "MedicalWebPage"
                    },
                    payload: {
                        ...(revData?.payload || {}),
                        headline: revData?.payload?.headline || "World-Class Doctors, Personally Matched for You",
                        subheadline: revData?.payload?.subheadline || "Search, compare, and connect with leading specialists across the globe.",
                        doctors: revData?.payload?.doctors || undefined
                    },
                    siteSettings,
                    statusCode: 200
                };
            }
        }
        else if (normalizedPath === "/destinations" || normalizedPath.startsWith("/destinations/")) {
            const slug = normalizedPath.startsWith("/destinations/")
                ? normalizedPath.replace(/^\/destinations\/?/, "").split("/")[0]
                : "";
            const isDetail = Boolean(slug);
            const revData = await getFallbackPageRevision("destinations");
            const fallbackDestinations = revData?.payload?.destinations &&
                Array.isArray(revData?.payload?.destinations) &&
                revData?.payload?.destinations.length > 0
                ? revData?.payload?.destinations.filter((d) => d.active !== false)
                : ALL_DESTINATIONS;
            if (isDetail) {
                const destination = await resolveEnrichedDestinationDetail(slug, fallbackDestinations);
                if (destination) {
                    statusCode = 200;
                    dto = {
                        pageKind: "destinationDetail",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: destination.title,
                            description: destination.seoDescription || destination.subheadline,
                            canonicalPath: `/destinations/${destination.slug || slug}`,
                            robots: "index,follow",
                            schemaKind: "MedicalWebPage"
                        },
                        payload: {
                            destination,
                            slug: destination.slug || slug,
                            headline: destination.headline,
                            subheadline: destination.subheadline,
                            breadcrumbs: [
                                { name: "Home", item: "/" },
                                { name: "Destinations", item: "/destinations" },
                                { name: destination.name, item: `/destinations/${destination.slug || slug}` }
                            ]
                        },
                        siteSettings,
                        statusCode: 200
                    };
                }
                else {
                    statusCode = 404;
                    dto = {
                        pageKind: "notFound",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: "Destination Not Found | AKEEZO Healthcare Platform",
                            description: "The requested medical tourism destination could not be located. Explore our premier global medical tourism destinations directory.",
                            canonicalPath: "/destinations",
                            robots: "noindex,nofollow",
                            schemaKind: "WebPage"
                        },
                        payload: {},
                        siteSettings,
                        statusCode: 404
                    };
                }
            }
            else {
                statusCode = 200;
                dto = {
                    pageKind: "destinationDirectory",
                    path: normalizedPath,
                    locale: "en",
                    seo: revData?.seo || {
                        title: "All Destinations - Medical Tourism & Treatment in India | AKEEZO",
                        description: "Explore premier global medical tourism destinations and Indian healthcare hub cities. Compare hospital accreditations, treatment costs, and save up to 85% with AKEEZO.",
                        canonicalPath: "/destinations",
                        robots: "index,follow",
                        schemaKind: "MedicalWebPage"
                    },
                    payload: {
                        ...(revData?.payload || {}),
                        headline: revData?.payload?.headline || "Premier Medical Tourism Destinations",
                        subheadline: revData?.payload?.subheadline || "Discover world-class accredited hospitals, board-certified surgeons, and up to 85% cost savings across premier healthcare destinations.",
                        destinations: fallbackDestinations
                    },
                    siteSettings,
                    statusCode: 200
                };
            }
        }
        else if (normalizedPath === "/ask-cma" || normalizedPath === "/ask-akeezo") {
            res.redirect(301, "/community");
            return;
        }
        else if (normalizedPath === "/community" || normalizedPath.startsWith("/community/")) {
            const slug = normalizedPath.startsWith("/community/")
                ? normalizedPath.replace(/^\/community\/?/, "").split("/")[0]
                : "";
            const isDetail = Boolean(slug);
            if (isDetail) {
                let thread = null;
                if (mongoose.connection.readyState === 1) {
                    const doc = await CommunityThreadModel.findOne({ slug, status: "published" }).lean();
                    if (doc)
                        thread = doc;
                }
                if (!thread) {
                    thread = getCommunityThreadBySlug(slug);
                }
                if (thread) {
                    statusCode = 200;
                    dto = {
                        pageKind: "communityThread",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: `${thread.title} | Ask Akeezo Community`,
                            description: thread.content.slice(0, 160),
                            canonicalPath: `/community/${thread.slug}`,
                            robots: "index,follow",
                            schemaKind: "QAPage",
                        },
                        payload: {
                            thread,
                        },
                        siteSettings,
                        statusCode: 200,
                    };
                }
                else {
                    statusCode = 404;
                    dto = {
                        pageKind: "notFound",
                        path: normalizedPath,
                        locale: "en",
                        seo: {
                            title: "Discussion Not Found | AKEEZO Healthcare Community",
                            description: "The requested medical travel discussion thread could not be located.",
                            canonicalPath: "/community",
                            robots: "noindex,nofollow",
                            schemaKind: "WebPage",
                        },
                        payload: {},
                        siteSettings,
                        statusCode: 404,
                    };
                }
            }
            else {
                statusCode = 200;
                let threads = [];
                if (mongoose.connection.readyState === 1) {
                    const docs = await CommunityThreadModel.find({ status: "published" })
                        .sort({ isPinned: -1, upvotes: -1, createdAt: -1 })
                        .lean();
                    if (docs && docs.length > 0)
                        threads = docs;
                }
                if (threads.length === 0) {
                    threads = CURATED_COMMUNITY_THREADS;
                }
                dto = {
                    pageKind: "community",
                    path: normalizedPath,
                    locale: "en",
                    seo: {
                        title: "Medical Travel Q&A & Real Patient Stories | Ask Akeezo Community",
                        description: "Browse transparent surgical costs, hospital experiences, post-op recovery advice, and doctor-verified answers from 45+ countries.",
                        canonicalPath: "/community",
                        robots: "index,follow",
                        schemaKind: "MedicalWebPage",
                    },
                    payload: {
                        threads,
                    },
                    siteSettings,
                    statusCode: 200,
                };
            }
        }
        else if (normalizedPath === "/about" || normalizedPath === "/about-us") {
            statusCode = 200;
            const revData = await getFallbackPageRevision("about");
            const { stats: resolvedStats, liveStats } = await resolveAboutStats(revData?.payload?.stats);
            const aboutPayloadBase = {
                ...(revData?.payload || {}),
                headline: revData?.payload?.headline || "Hey! We're AKEEZO",
                subheadline: revData?.payload?.subheadline || "We're a team of patient advocates, healthcare researchers, and travel experts — obsessed with one thing: making world-class medical care reachable for anyone, anywhere.",
                stats: resolvedStats,
                liveStats,
            };
            const reviewsSection = resolveAboutReviews(aboutPayloadBase, settingsDoc);
            dto = {
                pageKind: "about",
                path: normalizedPath,
                locale: "en",
                seo: revData?.seo || {
                    title: "About Us | Hey! We're AKEEZO Healthcare Platform",
                    description: "Meet the team behind AKEEZO. A dedicated group of patient advocates, healthcare researchers, and travel experts making world-class medical care reachable for anyone, anywhere.",
                    canonicalPath: "/about",
                    robots: "index,follow",
                    schemaKind: "AboutPage"
                },
                payload: {
                    ...aboutPayloadBase,
                    reviewsSection,
                },
                siteSettings,
                statusCode: 200
            };
        }
        else if (normalizedPath === "/contact" || normalizedPath === "/contact-us") {
            statusCode = 200;
            const revData = await getFallbackPageRevision("contact");
            dto = {
                pageKind: "contact",
                path: normalizedPath,
                locale: "en",
                seo: revData?.seo || {
                    title: "Contact Us - Medical Tourism & Patient Support | AKEEZO",
                    description: "Get in touch with AKEEZO for personalized medical tourism assistance in India. Contact our care team for hospital quotes, specialist consultations, and travel guidance.",
                    canonicalPath: "/contact",
                    robots: "index,follow",
                    schemaKind: "ContactPage"
                },
                payload: {
                    ...(revData?.payload || {}),
                    headline: revData?.payload?.headline || "Contact Us",
                    subheadline: revData?.payload?.subheadline || "AKEEZO – Your trusted global platform to discover and compare world-class medical treatments in India."
                },
                siteSettings,
                statusCode: 200
            };
        }
        else if (LEGAL_SEO_MAP[normalizedPath]) {
            const legalSeo = LEGAL_SEO_MAP[normalizedPath];
            statusCode = 200;
            dto = {
                pageKind: "legal",
                path: normalizedPath,
                locale: "en",
                seo: {
                    title: legalSeo.title,
                    description: legalSeo.description,
                    canonicalPath: normalizedPath,
                    robots: "index,follow",
                    schemaKind: "WebPage"
                },
                payload: {},
                siteSettings,
                statusCode: 200
            };
        }
        else if (normalizedPath === "/changelog" || normalizedPath === "/changelogs") {
            statusCode = 200;
            let changelogs = [];
            if (mongoose.connection.readyState === 1) {
                changelogs = await ChangelogModel.find({
                    status: "published",
                    audience: { $in: ["all", "public"] },
                })
                    .sort({ releaseDate: -1 })
                    .limit(30)
                    .lean();
            }
            dto = {
                pageKind: "legal",
                path: "/changelog",
                locale: "en",
                seo: {
                    title: "Platform Changelog & Release Notes | AKEEZO Healthcare Platform",
                    description: "Follow the latest updates, clinical feature additions, integrations, and security releases across the AKEEZO Healthcare Platform.",
                    canonicalPath: "/changelog",
                    robots: "index,follow",
                    schemaKind: "WebPage",
                },
                payload: {
                    documentId: "changelog",
                    title: "Platform Changelog & Release Notes",
                    category: "System Updates",
                    changelogs,
                },
                siteSettings,
                statusCode: 200,
            };
        }
        else if (normalizedPath === "/blog" || normalizedPath === "/blogs" || normalizedPath === "/articles") {
            statusCode = 200;
            let articles = [];
            if (mongoose.connection.readyState === 1) {
                articles = await BlogPostModel.find({ status: "published" })
                    .select("-content")
                    .sort({ publishedAt: -1 })
                    .limit(50)
                    .lean();
            }
            dto = {
                pageKind: "blogDirectory",
                path: normalizedPath,
                locale: "en",
                seo: {
                    title: "Medical Travel & Healthcare Insights Blog | AKEEZO",
                    description: "Authoritative clinical insights, hospital selection guides, treatment cost comparisons, and patient recovery stories for medical travel in India.",
                    canonicalPath: "/blogs",
                    robots: "index,follow",
                    schemaKind: "CollectionPage",
                },
                payload: {
                    documentId: "blog",
                    title: "Medical Travel & Healthcare Insights",
                    category: "Clinical Editorial",
                    articles,
                },
                siteSettings,
                statusCode: 200,
            };
        }
        else if (normalizedPath.startsWith("/blog/") ||
            normalizedPath.startsWith("/blogs/") ||
            normalizedPath.startsWith("/articles/")) {
            const blogSlug = normalizedPath
                .replace(/^\/(?:blog|blogs|articles)\//, "")
                .replace(/\/$/, "")
                .toLowerCase();
            let articleDoc = null;
            let relatedArticles = [];
            if (mongoose.connection.readyState === 1) {
                articleDoc = await BlogPostModel.findOne({ slug: blogSlug, status: "published" }).lean();
                if (articleDoc) {
                    relatedArticles = await BlogPostModel.find({
                        _id: { $ne: articleDoc._id },
                        category: articleDoc.category,
                        status: "published",
                    })
                        .select("title slug excerpt category publishedAt estimatedReadTime")
                        .limit(3)
                        .lean();
                }
            }
            if (articleDoc) {
                statusCode = 200;
                dto = {
                    pageKind: "legal",
                    path: normalizedPath,
                    locale: "en",
                    seo: {
                        title: `${articleDoc.seo?.seoTitle || articleDoc.title} | AKEEZO`,
                        description: articleDoc.seo?.metaDescription || articleDoc.excerpt,
                        canonicalPath: `/blogs/${articleDoc.slug}`,
                        robots: articleDoc.seo?.noIndex ? "noindex,nofollow" : "index,follow",
                        schemaKind: articleDoc.seo?.schemaType || "MedicalWebPage",
                        ogMediaId: articleDoc.featuredImage?.url,
                    },
                    payload: {
                        documentId: "blog-article",
                        title: articleDoc.title,
                        category: articleDoc.category,
                        article: articleDoc,
                        relatedArticles,
                    },
                    siteSettings,
                    statusCode: 200,
                };
            }
            else if (blogSlug.length > 2) {
                const formattedTitle = blogSlug
                    .split("-")
                    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(" ");
                statusCode = 200;
                dto = {
                    pageKind: "legal",
                    path: normalizedPath,
                    locale: "en",
                    seo: {
                        title: `${formattedTitle} | AKEEZO`,
                        description: `Comprehensive medical travel and healthcare guide for ${formattedTitle}. Compare accredited hospital packages and patient recovery options.`,
                        canonicalPath: `/blogs/${blogSlug}`,
                        robots: "index,follow",
                        schemaKind: "MedicalWebPage",
                    },
                    payload: {
                        documentId: "blog-article",
                        title: formattedTitle,
                        category: "Clinical Editorial",
                        article: {
                            slug: blogSlug,
                            title: formattedTitle,
                            excerpt: `Comprehensive clinical insights and patient advisory guide for ${formattedTitle}.`,
                            content: `## Clinical Guide: ${formattedTitle}\n\nMedical travel and cross-border healthcare planning require careful consideration of clinical credentials, accredited medical facilities (JCI, NABH), and transparent treatment estimates.\n\n## Standards of Care & Safety Checklists\n\nBefore finalizing medical travel arrangements:\n1. Verify hospital accreditation and international patient department amenities.\n2. Review surgeon credentials and board certifications.\n3. Request itemized cost quotes including inpatient care, medications, and physical therapy.\n4. Plan sufficient post-operative recovery time before air travel.\n\nContact our clinical triage board for personalized consultations and accredited hospital recommendations.`,
                            publishedAt: new Date(),
                            medicalDisclaimerEnabled: true,
                            author: {
                                name: "Akeezo Medical Advisory Board",
                                role: "Specialist Clinical Reviewer",
                            },
                        },
                        relatedArticles: [],
                    },
                    siteSettings,
                    statusCode: 200,
                };
            }
            else {
                statusCode = 404;
                dto = {
                    pageKind: "notFound",
                    path: normalizedPath,
                    locale: "en",
                    seo: {
                        title: "Article Not Found | AKEEZO Healthcare Platform",
                        description: "The requested medical guide or article could not be located.",
                        canonicalPath: normalizedPath,
                        robots: "noindex,nofollow",
                        schemaKind: "WebPage",
                    },
                    payload: {},
                    siteSettings,
                    statusCode: 404,
                };
            }
        }
        else {
            // Genuine 404
            statusCode = 404;
            dto = {
                pageKind: "notFound",
                path: normalizedPath,
                locale: "en",
                seo: {
                    title: "404 - Healthcare Resource Not Found | AKEEZO Healthcare Platform",
                    description: "The requested medical procedure, hospital, or specialist could not be found. Contact our 24/7 care coordination desk for immediate assistance.",
                    canonicalPath: normalizedPath,
                    robots: "noindex,nofollow",
                    schemaKind: "WebPage"
                },
                payload: {},
                siteSettings,
                statusCode: 404
            };
        }
        // 3. Load HTML Template and Server Render Function
        let template = "";
        let render = null;
        const clientDist = path.resolve(webRoot, "dist/client");
        const serverDist = path.resolve(webRoot, "dist/server");
        let loadedViaVite = false;
        const vite = await getViteServer();
        if (vite) {
            try {
                const rawHtml = await fs.readFile(path.join(webRoot, "index.html"), "utf-8");
                template = await vite.transformIndexHtml(url, rawHtml);
                const mod = await vite.ssrLoadModule("/src/entry-server.tsx");
                render = mod.render;
                loadedViaVite = true;
            }
            catch (err) {
                console.warn("[Akeezo SSR] Vite transform/load failed, falling back to prebuilt bundle:", err);
            }
        }
        if (!loadedViaVite) {
            const templateCandidates = [
                path.join(clientDist, "template.html"),
                path.join(clientDist, "index.html"),
                path.join(webRoot, "index.html")
            ];
            for (const tPath of templateCandidates) {
                if (fsSync.existsSync(tPath)) {
                    const content = await fs.readFile(tPath, "utf-8");
                    if (content.includes("<!--ssr-outlet-->")) {
                        template = content;
                        break;
                    }
                }
            }
            if (!template && fsSync.existsSync(path.join(clientDist, "index.html"))) {
                template = await fs.readFile(path.join(clientDist, "index.html"), "utf-8");
            }
            const serverEntryPath = path.join(serverDist, "entry-server.js");
            const serverMtime = fsSync.existsSync(serverEntryPath) ? fsSync.statSync(serverEntryPath).mtimeMs : Date.now();
            const serverEntryUrl = `${pathToFileURL(serverEntryPath).href}?v=${serverMtime}`;
            const mod = await import(serverEntryUrl);
            render = mod.render;
        }
        if (!render || !template) {
            res.status(500).send("<!DOCTYPE html><html><body><h1>SSR Render Initialization Error</h1></body></html>");
            return;
        }
        // 4. Inject Head tags & window.__INITIAL_DATA__
        const origin = req.protocol + "://" + (req.get("host") || "akeezo.com");
        const canonicalUrl = dto.seo.canonicalPath.startsWith("http")
            ? dto.seo.canonicalPath
            : `${origin}${dto.seo.canonicalPath.startsWith("/") ? "" : "/"}${dto.seo.canonicalPath}`;
        // 4a. Third-Party Integrations Injection
        const integrations = dto.siteSettings?.integrations;
        // Google Tag Manager
        let gtmHeadSnippet = "";
        let gtmBodySnippet = "";
        if (integrations?.googleTagManager?.enabled && integrations.googleTagManager.containerId) {
            const gtmId = escapeHtml(integrations.googleTagManager.containerId.trim());
            gtmHeadSnippet = `
    <!-- Google Tag Manager -->
    <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${gtmId}');</script>
    <!-- End Google Tag Manager -->\n`;
            gtmBodySnippet = `
    <!-- Google Tag Manager (noscript) -->
    <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}"
    height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
    <!-- End Google Tag Manager (noscript) -->\n`;
        }
        // Google Analytics (GA4)
        let gaHeadSnippet = "";
        const gaMeasurementId = (integrations?.googleAnalytics?.measurementId ||
            integrations?.googleAnalyticsId ||
            "").trim();
        if (integrations?.googleAnalytics?.enabled && gaMeasurementId) {
            const gaId = escapeHtml(gaMeasurementId);
            const anonymize = integrations.googleAnalytics.anonymizeIp !== false;
            const configOpts = anonymize ? ", { 'anonymize_ip': true }" : "";
            gaHeadSnippet = `
    <!-- Google Analytics -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${gaId}'${configOpts});
    </script>
    <!-- End Google Analytics -->\n`;
        }
        // Meta Pixel
        let metaPixelHeadSnippet = "";
        if (integrations?.metaPixel?.enabled && integrations.metaPixel.pixelId) {
            const pixelId = escapeHtml(integrations.metaPixel.pixelId.trim());
            metaPixelHeadSnippet = `
    <!-- Meta Pixel Code -->
    <script>
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${pixelId}');
    fbq('track', 'PageView');
    </script>
    <noscript><img height="1" width="1" style="display:none"
    src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1"
    /></noscript>
    <!-- End Meta Pixel Code -->\n`;
        }
        const safeInitialDataJson = JSON.stringify(dto).replace(/</g, "\\u003c");
        const dynamicThemeCss = generateWebsiteThemeCss(dto.siteSettings?.websiteTheme);
        const isDark = dto.siteSettings?.websiteTheme?.mode === "dark";
        if (isDark && !template.includes('class="dark"')) {
            template = template.replace("<html", '<html class="dark"');
        }
        const fontUrl = getGoogleFontUrl(dto.siteSettings?.websiteTheme?.fontFamily) ||
            getGoogleFontUrl(dto.siteSettings?.websiteTheme?.headingFontFamily);
        const fontLinkHtml = fontUrl
            ? `    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n    <link rel="stylesheet" href="${fontUrl}">\n`
            : "";
        const headInjection = `
    <title>${escapeHtml(dto.seo.title)}</title>
    <meta name="description" content="${escapeHtml(dto.seo.description)}" />
    <meta name="robots" content="${escapeHtml(dto.seo.robots)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="icon" type="image/svg+xml" href="/logo/favicon.svg" />
    <link rel="apple-touch-icon" href="/logo/favicon.svg" />
    <meta property="og:title" content="${escapeHtml(dto.seo.title)}" />
    <meta property="og:description" content="${escapeHtml(dto.seo.description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(dto.seo.title)}" />
    <meta name="twitter:description" content="${escapeHtml(dto.seo.description)}" />
${fontLinkHtml}    <style id="akeezo-dynamic-theme">
${dynamicThemeCss}
    </style>
${gtmHeadSnippet}${gaHeadSnippet}${metaPixelHeadSnippet}    <script>window.__INITIAL_DATA__ = ${safeInitialDataJson};</script>
`;
        let htmlWithHead = template.replace("<!--ssr-head-->", headInjection);
        if (gtmBodySnippet) {
            htmlWithHead = htmlWithHead.replace(/<body[^>]*>/i, (bodyMatch) => `${bodyMatch}\n${gtmBodySnippet}`);
        }
        const [htmlStart, htmlEnd] = htmlWithHead.split("<!--ssr-outlet-->");
        if (!htmlEnd) {
            res.status(500).send("Template missing <!--ssr-outlet-->");
            return;
        }
        // 5. Stream React SSR output via renderToPipeableStream
        const transformStream = new PassThrough();
        const { pipe, abort } = render(url, dto, {
            onShellReady() {
                res.status(statusCode);
                res.setHeader("Content-Type", "text/html; charset=utf-8");
                res.write(htmlStart);
                pipe(transformStream);
            },
            onShellError(err) {
                console.error("[Akeezo SSR Shell Error]:", err);
                if (!res.headersSent) {
                    res.status(500).setHeader("Content-Type", "text/html; charset=utf-8").send(renderFallback500Html(siteSettings));
                }
            },
            onError(err) {
                console.error("[Akeezo SSR Error]:", err);
            }
        });
        transformStream.on("data", (chunk) => {
            res.write(chunk);
        });
        transformStream.on("end", () => {
            res.write(htmlEnd);
            res.end();
        });
        // Abort stream if taking too long
        setTimeout(() => {
            abort();
        }, 10000);
    }
    catch (err) {
        console.error("[Akeezo SSR Handler Exception]:", err);
        if (!res.headersSent) {
            try {
                const settingsDoc = await SiteSettings.findOne().lean().catch(() => null);
                const siteSettings = toSafeSiteSettings(settingsDoc);
                res.status(500).setHeader("Content-Type", "text/html; charset=utf-8").send(renderFallback500Html(siteSettings));
                return;
            }
            catch (_fallbackErr) {
                // Continue to next error handler if fallback extraction fails
            }
        }
        next(err);
    }
}
