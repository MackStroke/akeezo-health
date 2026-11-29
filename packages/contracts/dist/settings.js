import { z } from "zod";
import { AKEEZO_BRAND_PRIMARY, AKEEZO_BRAND_SECONDARY, deriveHarmonizedThemeTokens, generatePaletteScaleCssVars, } from "./colorSystem.js";
const CLASSIC_DERIVED = deriveHarmonizedThemeTokens({
    primaryColor: AKEEZO_BRAND_PRIMARY,
    secondaryColor: AKEEZO_BRAND_SECONDARY,
    mode: "light",
});
export const ThemeModeSchema = z.enum(["light", "dark", "auto"]);
export const WebsiteThemeSchema = z.object({
    // Brand & Action Colors (Akeezo Classic Color System)
    primaryColor: z.string().default(AKEEZO_BRAND_PRIMARY),
    secondaryColor: z.string().default(AKEEZO_BRAND_SECONDARY),
    accentColor: z.string().default(AKEEZO_BRAND_SECONDARY),
    actionColor: z.string().default(CLASSIC_DERIVED.websiteTheme.actionColor),
    actionHoverColor: z.string().default(CLASSIC_DERIVED.websiteTheme.actionHoverColor),
    actionAccentColor: z.string().default(CLASSIC_DERIVED.websiteTheme.actionAccentColor),
    socialIconColor: z.string().default(CLASSIC_DERIVED.websiteTheme.socialIconColor),
    confidentBannerBgColor: z.string().default(CLASSIC_DERIVED.websiteTheme.confidentBannerBgColor),
    confidentBannerTextColor: z.string().default(CLASSIC_DERIVED.websiteTheme.confidentBannerTextColor),
    navActiveColor: z.string().default(CLASSIC_DERIVED.websiteTheme.navActiveColor),
    floatingButtonBgColor: z.string().default(CLASSIC_DERIVED.websiteTheme.floatingButtonBgColor),
    floatingButtonTextColor: z.string().default(CLASSIC_DERIVED.websiteTheme.floatingButtonTextColor),
    // Surfaces & Backgrounds (Supporting Neutrals + Level 50 Tints)
    backgroundColor: z.string().default(CLASSIC_DERIVED.websiteTheme.backgroundColor),
    surfaceColor: z.string().default(CLASSIC_DERIVED.websiteTheme.surfaceColor),
    surfaceMutedColor: z.string().default(CLASSIC_DERIVED.websiteTheme.surfaceMutedColor),
    surfaceTealColor: z.string().default(CLASSIC_DERIVED.websiteTheme.surfaceTealColor),
    surfaceOrangeColor: z.string().default(CLASSIC_DERIVED.websiteTheme.surfaceOrangeColor),
    cardColor: z.string().default(CLASSIC_DERIVED.websiteTheme.cardColor),
    // Typography & Inks (Primary Ink / Slate / Muted Gray)
    textColor: z.string().default(CLASSIC_DERIVED.websiteTheme.textColor),
    textMutedColor: z.string().default(CLASSIC_DERIVED.websiteTheme.textMutedColor),
    headingColor: z.string().default(CLASSIC_DERIVED.websiteTheme.headingColor),
    // Borders & Accents (Border #DFE8E8 + Level 200 Tints)
    borderColor: z.string().default(CLASSIC_DERIVED.websiteTheme.borderColor),
    borderTealColor: z.string().default(CLASSIC_DERIVED.websiteTheme.borderTealColor),
    borderOrangeColor: z.string().default(CLASSIC_DERIVED.websiteTheme.borderOrangeColor),
    emergencyColor: z.string().default("#D92D20"),
    // Typography
    fontFamily: z.string().default("'Lato', system-ui, -apple-system, sans-serif"),
    headingFontFamily: z.string().default("'Lato', system-ui, -apple-system, sans-serif"),
    // Geometry / Radii
    radiusCard: z.string().default("20px"),
    radiusHero: z.string().default("30px"),
    radiusButton: z.string().default("12px"),
    radiusPill: z.string().default("999px"),
    // Display Mode & Preset
    mode: ThemeModeSchema.default("light"),
    activePreset: z.string().default("classic")
});
export const AdminThemeSchema = z.object({
    // Admin Identity & Accents
    primaryColor: z.string().default(CLASSIC_DERIVED.adminTheme.primaryColor),
    accentColor: z.string().default(CLASSIC_DERIVED.adminTheme.accentColor),
    secondaryColor: z.string().default(CLASSIC_DERIVED.adminTheme.secondaryColor),
    // Shell Layout Colors
    sidebarBackground: z.string().default(CLASSIC_DERIVED.adminTheme.sidebarBackground),
    sidebarText: z.string().default(CLASSIC_DERIVED.adminTheme.sidebarText),
    sidebarActiveBackground: z.string().default(CLASSIC_DERIVED.adminTheme.sidebarActiveBackground),
    headerBackground: z.string().default(CLASSIC_DERIVED.adminTheme.headerBackground),
    headerText: z.string().default(CLASSIC_DERIVED.adminTheme.headerText),
    contentBackground: z.string().default(CLASSIC_DERIVED.adminTheme.contentBackground),
    cardBackground: z.string().default(CLASSIC_DERIVED.adminTheme.cardBackground),
    // Inks & Borders
    textColor: z.string().default(CLASSIC_DERIVED.adminTheme.textColor),
    textMutedColor: z.string().default(CLASSIC_DERIVED.adminTheme.textMutedColor),
    borderColor: z.string().default(CLASSIC_DERIVED.adminTheme.borderColor),
    // Typography & Geometry
    fontFamily: z.string().default("'Lato', system-ui, -apple-system, sans-serif"),
    radiusCard: z.string().default("16px"),
    radiusButton: z.string().default("10px"),
    // Display Mode & Preset
    mode: ThemeModeSchema.default("light"),
    activePreset: z.string().default("classic")
});
export const DEFAULT_WEBSITE_THEME = {
    ...CLASSIC_DERIVED.websiteTheme,
    fontFamily: "'Lato', system-ui, -apple-system, sans-serif",
    headingFontFamily: "'Lato', system-ui, -apple-system, sans-serif",
    radiusCard: "20px",
    radiusHero: "30px",
    radiusButton: "12px",
    radiusPill: "999px",
    mode: "light",
    activePreset: "classic"
};
export const DEFAULT_ADMIN_THEME = {
    ...CLASSIC_DERIVED.adminTheme,
    fontFamily: "'Lato', system-ui, -apple-system, sans-serif",
    radiusCard: "16px",
    radiusButton: "10px",
    mode: "light",
    activePreset: "classic"
};
export const THEME_PRESETS = {
    classic: {
        id: "classic",
        name: "AKEEZO Classic (Teal & Orange)",
        description: "Official Akeezo color system: Teal #00C7BE & Orange #FF6D1B with WCAG AA Teal 800 (#00736E) / Orange 700 (#BD5114) CTAs and cool neutrals.",
        websiteTheme: { ...DEFAULT_WEBSITE_THEME },
        adminTheme: { ...DEFAULT_ADMIN_THEME }
    },
    emerald: {
        id: "emerald",
        name: "Emerald Vitality",
        description: "Invigorating healthcare green palette symbolizing renewal, wellness, and clinical trust.",
        websiteTheme: {
            primaryColor: "#10B981",
            secondaryColor: "#F59E0B",
            accentColor: "#D97706",
            actionColor: "#059669",
            actionHoverColor: "#047857",
            actionAccentColor: "#B45309",
            socialIconColor: "#059669",
            confidentBannerBgColor: "#059669",
            confidentBannerTextColor: "#FFFFFF",
            navActiveColor: "#059669",
            floatingButtonBgColor: "#059669",
            floatingButtonTextColor: "#FFFFFF",
            backgroundColor: "#FFFFFF",
            surfaceColor: "#FFFFFF",
            surfaceMutedColor: "#F0FDF4",
            surfaceTealColor: "#DCFCE7",
            surfaceOrangeColor: "#FEF3C7",
            cardColor: "#FFFFFF",
            textColor: "#1F2937",
            textMutedColor: "#4B5563",
            headingColor: "#064E3B",
            borderColor: "#E5E7EB",
            borderTealColor: "#A7F3D0",
            borderOrangeColor: "#FDE68A",
            emergencyColor: "#DC2626",
            fontFamily: "'Open Sans', system-ui, sans-serif",
            headingFontFamily: "'Open Sans', system-ui, sans-serif",
            radiusCard: "18px",
            radiusHero: "28px",
            radiusButton: "12px",
            radiusPill: "999px",
            mode: "light",
            activePreset: "emerald"
        },
        adminTheme: {
            primaryColor: "#059669",
            accentColor: "#10B981",
            secondaryColor: "#F59E0B",
            sidebarBackground: "#064E3B",
            sidebarText: "#ECFDF5",
            sidebarActiveBackground: "#065F46",
            headerBackground: "#FFFFFF",
            headerText: "#111827",
            contentBackground: "#F9FAFB",
            cardBackground: "#FFFFFF",
            textColor: "#111827",
            textMutedColor: "#6B7280",
            borderColor: "#E5E7EB",
            fontFamily: "'Open Sans', system-ui, sans-serif",
            radiusCard: "16px",
            radiusButton: "10px",
            mode: "light",
            activePreset: "emerald"
        }
    },
    sapphire: {
        id: "sapphire",
        name: "Ocean Sapphire Clinical",
        description: "Deep clinical oceanic blues conveying world-class hospital authority, reassurance, and precision.",
        websiteTheme: {
            primaryColor: "#0284C7",
            secondaryColor: "#F97316",
            accentColor: "#EA580C",
            actionColor: "#0369A1",
            actionHoverColor: "#075985",
            actionAccentColor: "#C2410C",
            socialIconColor: "#0369A1",
            confidentBannerBgColor: "#0369A1",
            confidentBannerTextColor: "#FFFFFF",
            navActiveColor: "#0369A1",
            floatingButtonBgColor: "#0369A1",
            floatingButtonTextColor: "#FFFFFF",
            backgroundColor: "#FFFFFF",
            surfaceColor: "#FFFFFF",
            surfaceMutedColor: "#F0F9FF",
            surfaceTealColor: "#E0F2FE",
            surfaceOrangeColor: "#FFEDD5",
            cardColor: "#FFFFFF",
            textColor: "#0F172A",
            textMutedColor: "#475569",
            headingColor: "#082F49",
            borderColor: "#E2E8F0",
            borderTealColor: "#BAE6FD",
            borderOrangeColor: "#FED7AA",
            emergencyColor: "#E11D48",
            fontFamily: "'Inter', system-ui, sans-serif",
            headingFontFamily: "'Inter', system-ui, sans-serif",
            radiusCard: "16px",
            radiusHero: "24px",
            radiusButton: "10px",
            radiusPill: "999px",
            mode: "light",
            activePreset: "sapphire"
        },
        adminTheme: {
            primaryColor: "#0369A1",
            accentColor: "#38BDF8",
            secondaryColor: "#F97316",
            sidebarBackground: "#082F49",
            sidebarText: "#F0F9FF",
            sidebarActiveBackground: "#0C4A6E",
            headerBackground: "#FFFFFF",
            headerText: "#0F172A",
            contentBackground: "#F8FAFC",
            cardBackground: "#FFFFFF",
            textColor: "#0F172A",
            textMutedColor: "#64748B",
            borderColor: "#E2E8F0",
            fontFamily: "'Inter', system-ui, sans-serif",
            radiusCard: "14px",
            radiusButton: "8px",
            mode: "light",
            activePreset: "sapphire"
        }
    },
    midnight: {
        id: "midnight",
        name: "Midnight Clinical (Dark)",
        description: "Sleek, eye-resting dark mode theme with neon cyan and warm amber contrast for night operation.",
        websiteTheme: {
            primaryColor: "#00C7BE",
            secondaryColor: "#FF8A3D",
            accentColor: "#FFA05C",
            actionColor: "#00A896",
            actionHoverColor: "#028073",
            actionAccentColor: "#D9681E",
            socialIconColor: "#00C7BE",
            confidentBannerBgColor: "#00A896",
            confidentBannerTextColor: "#FFFFFF",
            navActiveColor: "#00A896",
            floatingButtonBgColor: "#00A896",
            floatingButtonTextColor: "#FFFFFF",
            backgroundColor: "#061E1B",
            surfaceColor: "#0B2B27",
            surfaceMutedColor: "#0F3833",
            surfaceTealColor: "#134640",
            surfaceOrangeColor: "#3D2B1C",
            cardColor: "#0B2B27",
            textColor: "#F1F5F9",
            textMutedColor: "#94A3B8",
            headingColor: "#FFFFFF",
            borderColor: "#1E4B45",
            borderTealColor: "#00C7BE",
            borderOrangeColor: "#FF8A3D",
            emergencyColor: "#F43F5E",
            fontFamily: "'Poppins', system-ui, sans-serif",
            headingFontFamily: "'Poppins', system-ui, sans-serif",
            radiusCard: "20px",
            radiusHero: "30px",
            radiusButton: "12px",
            radiusPill: "999px",
            mode: "dark",
            activePreset: "midnight"
        },
        adminTheme: {
            primaryColor: "#00A896",
            accentColor: "#00C7BE",
            secondaryColor: "#FF8A3D",
            sidebarBackground: "#030E0D",
            sidebarText: "#F8FAFC",
            sidebarActiveBackground: "#092420",
            headerBackground: "#061E1B",
            headerText: "#F8FAFC",
            contentBackground: "#0B2B27",
            cardBackground: "#0F3833",
            textColor: "#F1F5F9",
            textMutedColor: "#94A3B8",
            borderColor: "#1E4B45",
            fontFamily: "'Poppins', system-ui, sans-serif",
            radiusCard: "16px",
            radiusButton: "10px",
            mode: "dark",
            activePreset: "midnight"
        }
    },
    warmCare: {
        id: "warmCare",
        name: "Warm Care (Coral & Violet)",
        description: "Gentle empathetic medical palette blending comforting coral warmth with royal healing violet.",
        websiteTheme: {
            primaryColor: "#8B5CF6",
            secondaryColor: "#FB923C",
            accentColor: "#F97316",
            actionColor: "#7C3AED",
            actionHoverColor: "#6D28D9",
            actionAccentColor: "#EA580C",
            socialIconColor: "#7C3AED",
            confidentBannerBgColor: "#7C3AED",
            confidentBannerTextColor: "#FFFFFF",
            navActiveColor: "#7C3AED",
            floatingButtonBgColor: "#7C3AED",
            floatingButtonTextColor: "#FFFFFF",
            backgroundColor: "#FFFFFF",
            surfaceColor: "#FFFFFF",
            surfaceMutedColor: "#FAF5FF",
            surfaceTealColor: "#F3E8FF",
            surfaceOrangeColor: "#FFF7ED",
            cardColor: "#FFFFFF",
            textColor: "#1E1B4B",
            textMutedColor: "#6B7280",
            headingColor: "#2E1065",
            borderColor: "#E9D5FF",
            borderTealColor: "#D8B4FE",
            borderOrangeColor: "#FED7AA",
            emergencyColor: "#E11D48",
            fontFamily: "'Lato', system-ui, -apple-system, sans-serif",
            headingFontFamily: "'Poppins', system-ui, sans-serif",
            radiusCard: "22px",
            radiusHero: "32px",
            radiusButton: "14px",
            radiusPill: "999px",
            mode: "light",
            activePreset: "warmCare"
        },
        adminTheme: {
            primaryColor: "#7C3AED",
            accentColor: "#A78BFA",
            secondaryColor: "#FB923C",
            sidebarBackground: "#2E1065",
            sidebarText: "#FAF5FF",
            sidebarActiveBackground: "#3B0764",
            headerBackground: "#FFFFFF",
            headerText: "#1E1B4B",
            contentBackground: "#FAF5FF",
            cardBackground: "#FFFFFF",
            textColor: "#1E1B4B",
            textMutedColor: "#6B7280",
            borderColor: "#E9D5FF",
            fontFamily: "'Lato', system-ui, -apple-system, sans-serif",
            radiusCard: "16px",
            radiusButton: "10px",
            mode: "light",
            activePreset: "warmCare"
        }
    }
};
// ==========================================
// MEDIA WEB OPTIMIZATION SETTINGS SCHEMA
// ==========================================
export const MediaOptimizationSettingsSchema = z.object({
    autoOptimizeOnUpload: z.boolean().default(true),
    quality: z.number().min(1).max(100).default(80),
    maxWidth: z.number().min(100).max(4096).default(1920),
    maxHeight: z.number().min(100).max(4096).default(1920),
    generateVariants: z.boolean().default(true),
    format: z.enum(["webp", "original"]).default("webp"),
    preserveOriginals: z.boolean().default(true),
});
export const DEFAULT_MEDIA_OPTIMIZATION_SETTINGS = {
    autoOptimizeOnUpload: true,
    quality: 80,
    maxWidth: 1920,
    maxHeight: 1920,
    generateVariants: true,
    format: "webp",
    preserveOriginals: true,
};
// ==========================================
// 5 CORE THIRD-PARTY CLOUD & MARKETING INTEGRATIONS
// ==========================================
export const GoogleTagManagerConfigSchema = z.object({
    enabled: z.boolean().default(false),
    containerId: z.string().default(""), // e.g. GTM-XXXXXXX
});
export const GoogleCloudConfigSchema = z.object({
    enabled: z.boolean().default(true),
    projectId: z.string().default("akeezo-health-prod"),
    clientEmail: z.string().default("service-account@akeezo-health-prod.iam.gserviceaccount.com"),
    region: z.string().default("asia-south1"),
    storageBucket: z.string().default("gs://akeezo-vault-prod"),
    status: z.enum(["connected", "unconfigured", "error"]).default("connected"),
});
export const MetaPixelConfigSchema = z.object({
    enabled: z.boolean().default(false),
    pixelId: z.string().default(""), // e.g. 123456789012345
    testEventCode: z.string().default(""),
});
export const GeminiApiConfigSchema = z.object({
    enabled: z.boolean().default(true),
    apiKey: z.string().default(""),
    apiKeyMasked: z.string().default(""),
    model: z.string().default("gemini-2.0-flash"),
    temperature: z.number().min(0).max(1).default(0.2),
    status: z.enum(["active", "unconfigured", "error"]).default("active"),
    lastTestedAt: z.string().optional(),
});
export const GoogleAnalyticsConfigSchema = z.object({
    enabled: z.boolean().default(true),
    measurementId: z.string().default("G-AKEEZO2026X"),
    anonymizeIp: z.boolean().default(true),
});
export const GoogleReviewsIntegrationConfigSchema = z.object({
    enabled: z.boolean().default(false),
    placeId: z.string().default(""),
    apiKey: z.string().default(""),
    apiKeyMasked: z.string().default(""),
    profileUrl: z.string().default("https://g.page/r/CdcHj8nzvnyEEBM/review"),
    mode: z.enum(["live_with_fallback", "manual_only"]).default("live_with_fallback"),
    status: z.enum(["connected", "unconfigured", "error", "manual"]).default("unconfigured"),
    lastSyncedAt: z.string().optional(),
    lastError: z.string().optional(),
});
export const TrustpilotIntegrationConfigSchema = z.object({
    enabled: z.boolean().default(false),
    businessUnitId: z.string().default(""),
    domain: z.string().default("akeezo.com"),
    apiKey: z.string().default(""),
    apiKeyMasked: z.string().default(""),
    profileUrl: z.string().default("https://www.trustpilot.com/evaluate/akeezo.com"),
    mode: z.enum(["live_with_fallback", "manual_only"]).default("live_with_fallback"),
    status: z.enum(["connected", "unconfigured", "error", "manual"]).default("unconfigured"),
    lastSyncedAt: z.string().optional(),
    lastError: z.string().optional(),
});
export const PlatformIntegrationsSchema = z.object({
    googleTagManager: GoogleTagManagerConfigSchema.default({}),
    googleCloud: GoogleCloudConfigSchema.default({}),
    metaPixel: MetaPixelConfigSchema.default({}),
    gemini: GeminiApiConfigSchema.default({}),
    googleAnalytics: GoogleAnalyticsConfigSchema.default({}),
    googleReviews: GoogleReviewsIntegrationConfigSchema.default({}),
    trustpilot: TrustpilotIntegrationConfigSchema.default({}),
    // Legacy / mask backward-compatibility fields
    googleAnalyticsId: z.string().optional(),
    firebaseProjectMasked: z.string().optional(),
    smtpHostMasked: z.string().optional(),
    storageBucketMasked: z.string().optional(),
});
export const DEFAULT_PLATFORM_INTEGRATIONS = {
    googleTagManager: {
        enabled: false,
        containerId: "GTM-AKZ89P4",
    },
    googleCloud: {
        enabled: true,
        projectId: "akeezo-health-prod",
        clientEmail: "service-account@akeezo-health-prod.iam.gserviceaccount.com",
        region: "asia-south1",
        storageBucket: "gs://akeezo-vault-prod",
        status: "connected",
    },
    metaPixel: {
        enabled: false,
        pixelId: "982347109283471",
        testEventCode: "",
    },
    gemini: {
        enabled: true,
        apiKey: "",
        apiKeyMasked: "AIzaSy••••••••••••••••••••••••••••",
        model: "gemini-2.0-flash",
        temperature: 0.2,
        status: "active",
    },
    googleAnalytics: {
        enabled: true,
        measurementId: "G-AKEEZO2026X",
        anonymizeIp: true,
    },
    googleReviews: {
        enabled: false,
        placeId: "",
        apiKey: "",
        apiKeyMasked: "",
        profileUrl: "https://g.page/r/CdcHj8nzvnyEEBM/review",
        mode: "live_with_fallback",
        status: "unconfigured",
    },
    trustpilot: {
        enabled: false,
        businessUnitId: "",
        domain: "akeezo.com",
        apiKey: "",
        apiKeyMasked: "",
        profileUrl: "https://www.trustpilot.com/evaluate/akeezo.com",
        mode: "live_with_fallback",
        status: "unconfigured",
    },
    googleAnalyticsId: "G-AKEEZO2026X",
    firebaseProjectMasked: "akeezo-health-prod (Active)",
    smtpHostMasked: "smtp.sendgrid.net (Configured)",
    storageBucketMasked: "gs://akeezo-vault-prod (Protected)",
};
export const CarouselSlideSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    badgeText: z.string(),
    badgeStyle: z.string().default("orange"), // "orange" | "teal" | "purple" | "blue" | "emerald"
    buttonText: z.string(),
    buttonAction: z.string().default("calculator"), // "calculator" | "explore" | "link" | "whatsapp"
    buttonLink: z.string().optional().default(""),
    accentColor: z.string().default("orange"), // "orange" | "teal" | "purple" | "blue" | "emerald"
    iconName: z.string().default("calculator"), // "calculator" | "compass" | "shield" | "heart" | "stethoscope" | "award" | "activity"
    image: z.string().optional(),
    isActive: z.boolean().default(true),
    order: z.number().default(0)
});
export const DEFAULT_CAROUSEL_SLIDES = [
    {
        id: "calculator",
        title: "Get Your Personalized Price",
        description: "See the real price before you talk to anyone. Compare itemized hospital quotes, room categories, and physician fees with zero markups.",
        badgeText: "Save Up To 70%",
        badgeStyle: "orange",
        buttonText: "Get Your Estimate in 1 Minute",
        buttonAction: "calculator",
        buttonLink: "/cost-calculator",
        accentColor: "orange",
        iconName: "calculator",
        image: "/uploads/Personalized hospital price comparison clipboard-2.webp",
        isActive: true,
        order: 1
    },
    {
        id: "destinations",
        title: "Explore Treatments & Hospitals",
        description: "Every accredited Indian healthcare destination, JCI-certified hospital, and world-renowned department chair organized in one directory.",
        badgeText: "150+ Verified Hubs",
        badgeStyle: "teal",
        buttonText: "Explore All Specialities",
        buttonAction: "explore",
        buttonLink: "/hospitals",
        accentColor: "teal",
        iconName: "compass",
        image: "/uploads/Healthcare directory with hospital and doctor-1.webp",
        isActive: true,
        order: 2
    },
    {
        id: "second-opinion",
        title: "Free Clinical Second Opinion",
        description: "Upload diagnostic scans or pathology reports to receive independent treatment evaluations from top Indian department chairs within 24-48 hours.",
        badgeText: "100% Free & Confidential",
        badgeStyle: "purple",
        buttonText: "Get Free Second Opinion",
        buttonAction: "whatsapp",
        buttonLink: "/#opinion",
        accentColor: "purple",
        iconName: "stethoscope",
        image: "/uploads/Second Opinion, Clear Answers-1.webp",
        isActive: true,
        order: 3
    },
    {
        id: "medical-visa",
        title: "Fast-Track Medical Visa (FRRO)",
        description: "Official hospital invitation letters dispatched in under 24 hours. Complete airport reception, private transport, and local language concierge.",
        badgeText: "24-48h Visa Letter",
        badgeStyle: "emerald",
        buttonText: "Learn About Visa Support",
        buttonAction: "link",
        buttonLink: "/#visa",
        accentColor: "emerald",
        iconName: "shield",
        image: "/uploads/Airport and hotel stay benefit-2.webp",
        isActive: true,
        order: 4
    }
];
export const CurrencyFormatEnum = z.enum([
    "symbol_first",
    "symbol_first_space",
    "symbol_last",
    "code_suffix",
    "symbol_and_code"
]);
export const CurrencyOptionSchema = z.object({
    code: z.string(),
    name: z.string(),
    symbol: z.string(),
    rateToUsd: z.number().default(1),
    countryCode: z.string().optional(),
    flagUrl: z.string().optional(),
    format: CurrencyFormatEnum.default("symbol_first"),
    isActive: z.boolean().default(true)
});
export const DEFAULT_SUPPORTED_CURRENCIES = [
    { code: "USD", name: "US Dollar", symbol: "$", rateToUsd: 1, countryCode: "US", flagUrl: "https://flagcdn.com/w40/us.png", format: "symbol_first", isActive: true },
    { code: "INR", name: "Indian Rupee", symbol: "₹", rateToUsd: 83.5, countryCode: "IN", flagUrl: "https://flagcdn.com/w40/in.png", format: "symbol_first", isActive: true },
    { code: "EUR", name: "Euro", symbol: "€", rateToUsd: 0.92, countryCode: "EU", flagUrl: "https://flagcdn.com/w40/eu.png", format: "symbol_first", isActive: true },
    { code: "GBP", name: "British Pound", symbol: "£", rateToUsd: 0.79, countryCode: "GB", flagUrl: "https://flagcdn.com/w40/gb.png", format: "symbol_first", isActive: true },
    { code: "AED", name: "UAE Dirham", symbol: "د.إ", rateToUsd: 3.67, countryCode: "AE", flagUrl: "https://flagcdn.com/w40/ae.png", format: "symbol_first", isActive: true },
    { code: "SAR", name: "Saudi Riyal", symbol: "﷼", rateToUsd: 3.75, countryCode: "SA", flagUrl: "https://flagcdn.com/w40/sa.png", format: "symbol_first", isActive: true },
    { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", rateToUsd: 118, countryCode: "BD", flagUrl: "https://flagcdn.com/w40/bd.png", format: "symbol_first", isActive: true },
    { code: "NGN", name: "Nigerian Naira", symbol: "₦", rateToUsd: 1450, countryCode: "NG", flagUrl: "https://flagcdn.com/w40/ng.png", format: "symbol_first", isActive: true },
    { code: "KES", name: "Kenyan Shilling", symbol: "KSh", rateToUsd: 130, countryCode: "KE", flagUrl: "https://flagcdn.com/w40/ke.png", format: "symbol_first", isActive: true },
    { code: "OMR", name: "Omani Rial", symbol: "ر.ع.", rateToUsd: 0.385, countryCode: "OM", flagUrl: "https://flagcdn.com/w40/om.png", format: "symbol_first", isActive: true },
    { code: "AUD", name: "Australian Dollar", symbol: "A$", rateToUsd: 1.52, countryCode: "AU", flagUrl: "https://flagcdn.com/w40/au.png", format: "symbol_first", isActive: true },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$", rateToUsd: 1.38, countryCode: "CA", flagUrl: "https://flagcdn.com/w40/ca.png", format: "symbol_first", isActive: true },
    { code: "TRY", name: "Turkish Lira", symbol: "₺", rateToUsd: 32.5, countryCode: "TR", flagUrl: "https://flagcdn.com/w40/tr.png", format: "symbol_first", isActive: true },
    { code: "THB", name: "Thai Baht", symbol: "฿", rateToUsd: 36.8, countryCode: "TH", flagUrl: "https://flagcdn.com/w40/th.png", format: "symbol_first", isActive: true },
    { code: "RUB", name: "Russian Ruble", symbol: "₽", rateToUsd: 92.0, countryCode: "RU", flagUrl: "https://flagcdn.com/w40/ru.png", format: "symbol_last", isActive: true }
];
export const DEFAULT_CURRENCY_RATES = {
    USD: 1,
    INR: 83.5,
    EUR: 0.92,
    GBP: 0.79,
    AED: 3.67,
    SAR: 3.75,
    BDT: 118,
    NGN: 1450,
    KES: 130,
    OMR: 0.385,
    AUD: 1.52,
    CAD: 1.38,
    TRY: 32.5,
    THB: 36.8,
    RUB: 92.0
};
export const CurrencySettingsSchema = z.object({
    defaultCurrency: z.string().default("USD"),
    defaultCurrencySymbol: z.string().default("$"),
    defaultFormat: CurrencyFormatEnum.default("symbol_first"),
    autoDetectLocationCurrency: z.boolean().default(true),
    rates: z.record(z.number()).default(DEFAULT_CURRENCY_RATES),
    supportedCurrencies: z.array(CurrencyOptionSchema).default(DEFAULT_SUPPORTED_CURRENCIES)
});
export const DEFAULT_CURRENCY_SETTINGS = {
    defaultCurrency: "USD",
    defaultCurrencySymbol: "$",
    defaultFormat: "symbol_first",
    autoDetectLocationCurrency: true,
    rates: DEFAULT_CURRENCY_RATES,
    supportedCurrencies: DEFAULT_SUPPORTED_CURRENCIES
};
export const SiteSettingsSchema = z.object({
    brandName: z.string().default("AKEEZO"),
    tagline: z.string().default("Heal In India, Heal By Akeezo"),
    legalEntityName: z.string().default("AKEEZO Healthcare Platform Private Limited"),
    officeAddress: z.string().default("Regus Elegance, Jasola District Centre, New Delhi, India 110025"),
    headquartersAddress: z.string().optional(),
    phone: z.string().default("+91 82876 39443"),
    careEmail: z.string().default("care@akeezo.com"),
    medicalEmail: z.string().default("medical@akeezo.com"),
    partnershipEmail: z.string().default("partnership@akeezo.com"),
    grievanceEmail: z.string().default("grievance@akeezo.com"),
    dpoEmail: z.string().default("dpo@akeezo.com"),
    consentEmail: z.string().default("consent@akeezo.com"),
    supportEmail: z.string().default("support@akeezo.com"),
    contactEmail: z.string().optional(),
    emergencyHelpline: z.string().optional(),
    whatsappHelpline: z.string().optional(),
    showTopUtilityBar: z.boolean().default(true),
    emergencyNotice: z.string().default("EMERGENCY?"),
    telegramChannel: z.string().default("https://t.me/akeezohealth"),
    supportedLocales: z.array(z.string()).default(["en"]),
    primaryColor: z.string().optional(),
    secondaryColor: z.string().optional(),
    accentColor: z.string().optional(),
    actionColor: z.string().optional(),
    socialIconColor: z.string().optional(),
    confidentBannerBgColor: z.string().optional(),
    confidentBannerTextColor: z.string().optional(),
    navActiveColor: z.string().optional(),
    floatingButtonBgColor: z.string().optional(),
    floatingButtonTextColor: z.string().optional(),
    websiteTheme: WebsiteThemeSchema.default(DEFAULT_WEBSITE_THEME),
    adminTheme: AdminThemeSchema.default(DEFAULT_ADMIN_THEME),
    integrations: PlatformIntegrationsSchema.optional(),
    mediaSettings: MediaOptimizationSettingsSchema.optional(),
    logoVariants: z
        .object({
        light: z.string().optional(),
        dark: z.string().optional(),
        mark: z.string().optional()
    })
        .optional(),
    grievanceOfficer: z
        .object({
        name: z.string().optional(),
        designation: z.string().optional(),
        email: z.string().optional(),
        helpline: z.string().optional(),
        address: z.string().optional()
    })
        .optional(),
    dpoContact: z
        .object({
        email: z.string().optional(),
        address: z.string().optional()
    })
        .optional(),
    socialLinks: z.record(z.string()).optional(),
    carouselSlides: z.array(CarouselSlideSchema).optional().default(DEFAULT_CAROUSEL_SLIDES),
    directoryDoctors: z
        .array(z.object({
        name: z.string(),
        role: z.string(),
        experience: z.string().optional(),
        slug: z.string().optional(),
        hospital: z.string().optional(),
        image: z.string().optional(),
    }))
        .optional(),
    directoryHospitals: z
        .array(z.object({
        name: z.string(),
        location: z.string(),
        city: z.string().optional(),
        country: z.string().optional(),
        accreditation: z.string().optional(),
        slug: z.string().optional(),
        image: z.string().optional(),
    }))
        .optional(),
    directoryTreatments: z
        .array(z.object({
        name: z.string(),
        category: z.string().optional(),
        slug: z.string().optional(),
        avgCostAbroad: z.string().optional(),
        avgCostHome: z.string().optional(),
        recoveryTime: z.string().optional(),
        isTopTreatment: z.boolean().optional(),
        image: z.string().optional(),
        active: z.boolean().optional(),
    }))
        .optional(),
    directoryDestinations: z
        .array(z.object({
        country: z.string(),
        name: z.string().optional(),
        cityHighlights: z.string().optional(),
        savingsPercentage: z.number().optional(),
        hospitalCount: z.number().optional(),
        tagline: z.string().optional(),
        slug: z.string().optional(),
        image: z.string().optional(),
        active: z.boolean().optional(),
    }))
        .optional(),
    currencySettings: CurrencySettingsSchema.default(DEFAULT_CURRENCY_SETTINGS)
});
// Helper functions for CSS variable generation
export function sanitizeCssValue(val) {
    if (!val)
        return "";
    // Strip characters that could terminate CSS rules or inject tags
    return val.replace(/[<>{};]/g, "").trim();
}
export function websiteThemeToCssVariables(theme) {
    const merged = { ...DEFAULT_WEBSITE_THEME, ...(theme || {}) };
    const paletteVars = generatePaletteScaleCssVars(merged.primaryColor, merged.secondaryColor);
    return {
        ...paletteVars,
        "--brand-teal": sanitizeCssValue(merged.primaryColor),
        "--brand-orange": sanitizeCssValue(merged.secondaryColor),
        "--brand-orange-alt": sanitizeCssValue(merged.accentColor),
        "--action": sanitizeCssValue(merged.actionColor),
        "--action-hover": sanitizeCssValue(merged.actionHoverColor),
        "--action-accent": sanitizeCssValue(merged.actionAccentColor),
        "--social-icon-color": sanitizeCssValue(merged.socialIconColor || merged.actionColor || "#00736E"),
        "--confident-banner-bg": sanitizeCssValue(merged.confidentBannerBgColor || merged.actionColor || "#00736E"),
        "--confident-banner-text": sanitizeCssValue(merged.confidentBannerTextColor || "#FFFFFF"),
        "--nav-active": sanitizeCssValue(merged.navActiveColor || merged.actionColor || "#00736E"),
        "--nav-active-hover": sanitizeCssValue(merged.actionHoverColor || "#00504C"),
        "--floating-button-bg": sanitizeCssValue(merged.floatingButtonBgColor || merged.actionColor || "#00736E"),
        "--floating-button-text": sanitizeCssValue(merged.floatingButtonTextColor || "#FFFFFF"),
        "--action-orange": sanitizeCssValue(merged.secondaryColor),
        "--action-orange-alt": sanitizeCssValue(merged.accentColor),
        "--surface": sanitizeCssValue(merged.surfaceColor),
        "--surface-muted": sanitizeCssValue(merged.surfaceMutedColor),
        "--surface-teal": sanitizeCssValue(merged.surfaceTealColor),
        "--surface-orange": sanitizeCssValue(merged.surfaceOrangeColor),
        "--ink": sanitizeCssValue(merged.textColor),
        "--ink-muted": sanitizeCssValue(merged.textMutedColor),
        "--border": sanitizeCssValue(merged.borderColor),
        "--border-teal": sanitizeCssValue(merged.borderTealColor),
        "--border-orange": sanitizeCssValue(merged.borderOrangeColor),
        "--emergency": sanitizeCssValue(merged.emergencyColor),
        "--navy": sanitizeCssValue(merged.headingColor),
        "--font-ui": sanitizeCssValue(merged.fontFamily),
        "--font-heading": sanitizeCssValue(merged.headingFontFamily),
        "--radius-card": sanitizeCssValue(merged.radiusCard),
        "--radius-hero": sanitizeCssValue(merged.radiusHero),
        "--radius-pill": sanitizeCssValue(merged.radiusPill),
        "--radius-sm": "8px",
        "--radius-md": sanitizeCssValue(merged.radiusButton),
        "--radius-lg": "16px",
        "--radius-xl": sanitizeCssValue(merged.radiusCard),
        "--radius-2xl": "24px",
        "--radius-3xl": sanitizeCssValue(merged.radiusHero),
        "--radius-full": sanitizeCssValue(merged.radiusPill),
        "--radius": sanitizeCssValue(merged.radiusButton),
        "--background": sanitizeCssValue(merged.backgroundColor),
        "--foreground": sanitizeCssValue(merged.textColor),
        "--card": sanitizeCssValue(merged.cardColor),
        "--card-foreground": sanitizeCssValue(merged.textColor),
        "--popover": sanitizeCssValue(merged.cardColor),
        "--popover-foreground": sanitizeCssValue(merged.textColor),
        "--primary": sanitizeCssValue(merged.actionColor),
        "--primary-foreground": "#ffffff",
        "--secondary": sanitizeCssValue(merged.surfaceTealColor),
        "--secondary-foreground": sanitizeCssValue(merged.actionColor),
        "--muted": sanitizeCssValue(merged.surfaceMutedColor),
        "--muted-foreground": sanitizeCssValue(merged.textMutedColor),
        "--accent": sanitizeCssValue(merged.surfaceOrangeColor),
        "--accent-foreground": sanitizeCssValue(merged.actionAccentColor),
        "--destructive": sanitizeCssValue(merged.emergencyColor),
        "--destructive-foreground": "#ffffff",
        "--ring": sanitizeCssValue(merged.actionColor)
    };
}
export function adminThemeToCssVariables(theme) {
    const merged = { ...DEFAULT_ADMIN_THEME, ...(theme || {}) };
    return {
        "--admin-primary": sanitizeCssValue(merged.primaryColor),
        "--admin-accent": sanitizeCssValue(merged.accentColor),
        "--admin-secondary": sanitizeCssValue(merged.secondaryColor),
        "--admin-sidebar-bg": sanitizeCssValue(merged.sidebarBackground),
        "--admin-sidebar-text": sanitizeCssValue(merged.sidebarText),
        "--admin-sidebar-active": sanitizeCssValue(merged.sidebarActiveBackground),
        "--admin-header-bg": sanitizeCssValue(merged.headerBackground),
        "--admin-header-text": sanitizeCssValue(merged.headerText),
        "--admin-content-bg": sanitizeCssValue(merged.contentBackground),
        "--admin-card-bg": sanitizeCssValue(merged.cardBackground),
        "--admin-text": sanitizeCssValue(merged.textColor),
        "--admin-text-muted": sanitizeCssValue(merged.textMutedColor),
        "--admin-border": sanitizeCssValue(merged.borderColor),
        "--admin-font": sanitizeCssValue(merged.fontFamily),
        "--admin-radius-card": sanitizeCssValue(merged.radiusCard),
        "--admin-radius-button": sanitizeCssValue(merged.radiusButton)
    };
}
export function generateWebsiteThemeCss(theme) {
    const vars = websiteThemeToCssVariables(theme);
    const rules = Object.entries(vars)
        .map(([key, val]) => `  ${key}: ${val};`)
        .join("\n");
    return `:root {\n${rules}\n}`;
}
export function generateAdminThemeCss(theme) {
    const vars = adminThemeToCssVariables(theme);
    const rules = Object.entries(vars)
        .map(([key, val]) => `  ${key}: ${val};`)
        .join("\n");
    return `:root {\n${rules}\n}`;
}
export function extractPrimaryFontName(fontFamily) {
    if (!fontFamily)
        return null;
    const cleaned = sanitizeCssValue(fontFamily);
    const first = cleaned.split(",")[0].trim().replace(/^['"]|['"]$/g, "").trim();
    if (!first)
        return null;
    const generic = [
        "system-ui",
        "-apple-system",
        "blinkmacsystemfont",
        "segoe ui",
        "sans-serif",
        "serif",
        "monospace",
        "cursive",
        "fantasy",
        "inherit",
        "initial"
    ];
    if (generic.includes(first.toLowerCase())) {
        return null;
    }
    return first;
}
export function getGoogleFontUrl(fontFamily) {
    const fontName = extractPrimaryFontName(fontFamily);
    if (!fontName)
        return null;
    // Lato is bundled locally via @fontsource/lato in index.css
    if (fontName.toLowerCase() === "lato")
        return null;
    const encoded = fontName.replace(/\s+/g, "+");
    return `https://fonts.googleapis.com/css2?family=${encoded}:wght@300;400;500;600;700;800;900&display=swap`;
}
/**
 * Format an amount in USD or target currency according to symbol, rate and display format
 */
export function formatCurrencyAmount(amount, currencyCode = "USD", currencySymbol = "$", format = "symbol_first", rateToUsd = 1) {
    if (isNaN(amount))
        return "";
    const converted = rateToUsd !== 1 ? Math.round(amount * rateToUsd) : Math.round(amount);
    const locale = currencyCode.toUpperCase() === "INR" ? "en-IN" : "en-US";
    const formattedNumber = converted.toLocaleString(locale);
    switch (format) {
        case "symbol_first_space":
            return `${currencySymbol} ${formattedNumber}`;
        case "symbol_last":
            return `${formattedNumber} ${currencySymbol}`;
        case "code_suffix":
            return `${formattedNumber} ${currencyCode}`;
        case "symbol_and_code":
            return `${currencySymbol}${formattedNumber} ${currencyCode}`;
        case "symbol_first":
        default:
            return `${currencySymbol}${formattedNumber}`;
    }
}
/**
 * Parses a price string (e.g. "$2,500 - $6,500" or "$4,500") and converts each USD value to target currency
 */
export function convertAndFormatPriceRange(rawPrice, targetCurrency = "USD", targetSymbol = "$", rateToUsd = 1, format = "symbol_first") {
    if (!rawPrice || typeof rawPrice !== "string")
        return "";
    const trimmed = rawPrice.trim();
    // Only convert strings that represent a currency amount/range (contain '$' or are pure numeric/USD values)
    const looksMonetary = trimmed.includes("$") ||
        /^\s*[\d,]+(?:\.\d+)?(?:\s*(?:[-–—]|to)\s*[\d,]+(?:\.\d+)?)?\s*(?:usd)?\s*$/i.test(trimmed);
    if (!looksMonetary) {
        return rawPrice;
    }
    // Check if the rawPrice is a range like "$2,500 - $6,500" or "$2,500 – $6,500"
    const rangeMatch = trimmed.match(/\$?\s*([\d,]+(?:\.\d+)?)\s*(?:[-–—]|to)\s*\$?\s*([\d,]+(?:\.\d+)?)/i);
    if (rangeMatch && rangeMatch[1] && rangeMatch[2]) {
        const minVal = parseFloat(rangeMatch[1].replace(/,/g, ""));
        const maxVal = parseFloat(rangeMatch[2].replace(/,/g, ""));
        if (!isNaN(minVal) && !isNaN(maxVal)) {
            const formattedMin = formatCurrencyAmount(minVal, targetCurrency, targetSymbol, format, rateToUsd);
            const formattedMax = formatCurrencyAmount(maxVal, targetCurrency, targetSymbol, format, rateToUsd);
            return `${formattedMin} – ${formattedMax}`;
        }
    }
    // Single value case: e.g. "$2,500"
    const singleMatch = trimmed.match(/\$?\s*([\d,]+(?:\.\d+)?)/);
    if (singleMatch && singleMatch[1]) {
        const val = parseFloat(singleMatch[1].replace(/,/g, ""));
        if (!isNaN(val)) {
            return formatCurrencyAmount(val, targetCurrency, targetSymbol, format, rateToUsd);
        }
    }
    return rawPrice;
}
