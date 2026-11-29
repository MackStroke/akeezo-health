import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { app } from "../main.js";
import { SiteSettings, UserModel } from "../db/models/index.js";
import { hashPassword, signToken } from "../utils/auth.js";
import { DEFAULT_WEBSITE_THEME, DEFAULT_ADMIN_THEME, THEME_PRESETS, generateWebsiteThemeCss, extractPrimaryFontName, getGoogleFontUrl, generateColorScale, generateMutedTones, deriveHarmonizedThemeTokens, getWcagContrastRatio, AKEEZO_NEUTRALS, } from "@akeezo/contracts";
import { renderFallback500Html, toSafeSiteSettings } from "../ssr/renderer.js";
describe("Theme Settings Architecture Verification Suite", async () => {
    let serverInstance;
    let baseUrl = "";
    let adminToken = "";
    before(async () => {
        if (mongoose.connection.readyState !== 1) {
            await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/akeezo_local");
        }
        // Super Admin user
        let adminUser = await UserModel.findOne({ email: "priti@akeezo.com" });
        if (!adminUser) {
            adminUser = await UserModel.create({
                name: "Priti",
                email: "priti@akeezo.com",
                phone: "+91 82876 39443",
                role: "admin",
                passwordHash: hashPassword("Akeezo@2026!"),
                status: "active",
                phoneVerified: true,
            });
        }
        adminToken = signToken({ userId: adminUser._id.toString(), role: "admin" });
        // Use dynamic port 0 to prevent conflicts
        await new Promise((resolve) => {
            serverInstance = app.listen(0, "127.0.0.1", () => {
                const port = serverInstance.address().port;
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });
    after(async () => {
        // Reset theme back to default before disconnecting
        await SiteSettings.findOneAndUpdate({ environment: "development" }, {
            $set: {
                websiteTheme: DEFAULT_WEBSITE_THEME,
                adminTheme: DEFAULT_ADMIN_THEME,
                primaryColor: DEFAULT_WEBSITE_THEME.primaryColor,
                secondaryColor: DEFAULT_WEBSITE_THEME.secondaryColor,
                accentColor: DEFAULT_WEBSITE_THEME.accentColor,
                actionColor: DEFAULT_WEBSITE_THEME.actionColor,
            },
        });
        if (serverInstance) {
            if (typeof serverInstance.closeAllConnections === "function") {
                serverInstance.closeAllConnections();
            }
            await new Promise((resolve) => serverInstance.close(() => resolve()));
        }
        if (mongoose.connection.readyState === 1) {
            await mongoose.disconnect();
        }
    });
    test("1. GET /api/v1/site: Delivers complete websiteTheme and adminTheme token objects", async () => {
        const res = await fetch(`${baseUrl}/api/v1/site`);
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.ok(json.data, "Site endpoint must return data");
        const { websiteTheme, adminTheme } = json.data;
        assert.ok(websiteTheme, "Must include websiteTheme");
        assert.ok(adminTheme, "Must include adminTheme");
        // Check essential theme tokens
        assert.ok(websiteTheme.primaryColor, "websiteTheme must have primaryColor");
        assert.ok(websiteTheme.actionColor, "websiteTheme must have actionColor");
        assert.ok(websiteTheme.secondaryColor, "websiteTheme must have secondaryColor");
        assert.ok(websiteTheme.radiusCard, "websiteTheme must have radiusCard");
        assert.ok(websiteTheme.radiusButton, "websiteTheme must have radiusButton");
        assert.ok(websiteTheme.fontFamily, "websiteTheme must have fontFamily");
        assert.ok(websiteTheme.mode, "websiteTheme must have mode");
        assert.ok(adminTheme.primaryColor, "adminTheme must have primaryColor");
        assert.ok(adminTheme.sidebarBackground, "adminTheme must have sidebarBackground");
        assert.ok(adminTheme.headerBackground, "adminTheme must have headerBackground");
        assert.ok(adminTheme.radiusCard, "adminTheme must have radiusCard");
    });
    test("2. PUT /api/v1/admin/site-settings: Persists customized theme tokens and synchronizes top-level colors", async () => {
        const customWebsite = {
            primaryColor: "#0284C7",
            secondaryColor: "#F97316",
            accentColor: "#EA580C",
            actionColor: "#0369A1",
            actionHoverColor: "#075985",
            actionAccentColor: "#C2410C",
            backgroundColor: "#F8FAFC",
            surfaceColor: "#FFFFFF",
            surfaceMutedColor: "#F1F5F9",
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
            fontFamily: "'Inter', sans-serif",
            headingFontFamily: "'Inter', sans-serif",
            radiusCard: "18px",
            radiusHero: "28px",
            radiusButton: "14px",
            radiusPill: "999px",
            mode: "light",
            activePreset: "custom",
        };
        const customAdmin = {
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
            fontFamily: "'Inter', sans-serif",
            radiusCard: "14px",
            radiusButton: "8px",
            mode: "light",
            activePreset: "custom",
        };
        const putRes = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                websiteTheme: customWebsite,
                adminTheme: customAdmin,
            }),
        });
        assert.equal(putRes.status, 200, "Updating site settings must succeed");
        const putJson = await putRes.json();
        assert.equal(putJson.data.websiteTheme.primaryColor, "#0284C7");
        assert.equal(putJson.data.websiteTheme.radiusCard, "18px");
        assert.equal(putJson.data.websiteTheme.fontFamily, "'Inter', sans-serif");
        // Verify sync to top-level colors
        assert.equal(putJson.data.primaryColor, "#0284C7");
        assert.equal(putJson.data.secondaryColor, "#F97316");
        assert.equal(putJson.data.actionColor, "#0369A1");
        // Verify admin theme
        assert.equal(putJson.data.adminTheme.sidebarBackground, "#082F49");
        assert.equal(putJson.data.adminTheme.primaryColor, "#0369A1");
        // Verify persisted directly in MongoDB
        const docInDb = await SiteSettings.findOne({ environment: "development" }).lean();
        assert.ok(docInDb);
        assert.equal(docInDb.websiteTheme?.primaryColor, "#0284C7");
        assert.equal(docInDb.adminTheme?.sidebarBackground, "#082F49");
    });
    test("3. Input Sanitization: Strips potential CSS injection payloads from color and unit values", async () => {
        const maliciousPayload = {
            websiteTheme: {
                primaryColor: "red; } body { display: none !important; } /*",
                radiusCard: "20px; </style><script>alert(1)</script>",
            },
        };
        const res = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify(maliciousPayload),
        });
        assert.equal(res.status, 200);
        const json = await res.json();
        // Sanitized: must NOT contain semicolons, braces, or html tags
        assert.ok(!json.data.websiteTheme.primaryColor.includes(";"));
        assert.ok(!json.data.websiteTheme.primaryColor.includes("}"));
        assert.ok(!json.data.websiteTheme.radiusCard.includes("<"));
        assert.ok(!json.data.websiteTheme.radiusCard.includes(">"));
    });
    test("4. POST /api/v1/admin/theme/preset: Applies curated presets cleanly to website, admin, or both", async () => {
        // 4a. Apply Sapphire preset to both
        const sapphireRes = await fetch(`${baseUrl}/api/v1/admin/theme/preset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ presetId: "sapphire", target: "both" }),
        });
        assert.equal(sapphireRes.status, 200);
        const sapphireJson = await sapphireRes.json();
        assert.equal(sapphireJson.data.websiteTheme.activePreset, "sapphire");
        assert.equal(sapphireJson.data.websiteTheme.primaryColor, THEME_PRESETS.sapphire.websiteTheme.primaryColor);
        assert.equal(sapphireJson.data.adminTheme.activePreset, "sapphire");
        assert.equal(sapphireJson.data.adminTheme.sidebarBackground, THEME_PRESETS.sapphire.adminTheme.sidebarBackground);
        // 4b. Apply Midnight preset only to admin
        const midnightAdminRes = await fetch(`${baseUrl}/api/v1/admin/theme/preset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ presetId: "midnight", target: "admin" }),
        });
        assert.equal(midnightAdminRes.status, 200);
        const midnightJson = await midnightAdminRes.json();
        assert.equal(midnightJson.data.adminTheme.activePreset, "midnight");
        assert.equal(midnightJson.data.adminTheme.sidebarBackground, THEME_PRESETS.midnight.adminTheme.sidebarBackground);
        // Website theme remains sapphire
        assert.equal(midnightJson.data.websiteTheme.activePreset, "sapphire");
        // 4c. Reject unknown preset
        const invalidRes = await fetch(`${baseUrl}/api/v1/admin/theme/preset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ presetId: "nonexistent-preset" }),
        });
        assert.equal(invalidRes.status, 400);
        const invalidJson = await invalidRes.json();
        assert.equal(invalidJson.error.code, "INVALID_PRESET");
    });
    test("5. POST /api/v1/admin/theme/reset: Restores factory brand defaults", async () => {
        const resetRes = await fetch(`${baseUrl}/api/v1/admin/theme/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ target: "both" }),
        });
        assert.equal(resetRes.status, 200);
        const resetJson = await resetRes.json();
        assert.equal(resetJson.data.websiteTheme.primaryColor, DEFAULT_WEBSITE_THEME.primaryColor);
        assert.equal(resetJson.data.websiteTheme.actionColor, DEFAULT_WEBSITE_THEME.actionColor);
        assert.equal(resetJson.data.adminTheme.primaryColor, DEFAULT_ADMIN_THEME.primaryColor);
        assert.equal(resetJson.data.adminTheme.sidebarBackground, DEFAULT_ADMIN_THEME.sidebarBackground);
    });
    test("6. SSR Dynamic Injection: Injects <style id='akeezo-dynamic-theme'> with CSS variables into SSR HTML", async () => {
        // 6a. Set Emerald preset
        await fetch(`${baseUrl}/api/v1/admin/theme/preset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ presetId: "emerald", target: "both" }),
        });
        const ssrRes = await fetch(`${baseUrl}/`);
        assert.equal(ssrRes.status, 200);
        const html = await ssrRes.text();
        assert.ok(html.includes('id="akeezo-dynamic-theme"'), "SSR HTML must contain style tag with dynamic theme");
        assert.ok(html.includes("--brand-teal: #10B981"), "SSR HTML must contain customized Emerald primary brand color");
        assert.ok(html.includes("--action: #059669"), "SSR HTML must contain customized Emerald action button color");
        assert.ok(html.includes("--radius-card: 18px"), "SSR HTML must contain customized Emerald card radius");
    });
    test("7. Fallback 500 HTML Renderer: Injects dynamic theme variables into resilient error page", async () => {
        const customSettings = toSafeSiteSettings({
            websiteTheme: {
                ...DEFAULT_WEBSITE_THEME,
                primaryColor: "#E11D48",
                actionColor: "#BE123C",
            },
        });
        const html500 = renderFallback500Html(customSettings);
        assert.ok(html500.includes('id="akeezo-dynamic-theme"'), "Fallback 500 must contain dynamic theme style tag");
        assert.ok(html500.includes("--brand-teal: #E11D48"), "Fallback 500 must reflect custom primary color");
        assert.ok(html500.includes("--action: #BE123C"), "Fallback 500 must reflect custom action color");
    });
    test("8. Partial Theme Update: Deep merges updates and prevents token wipeout", async () => {
        // Apply warmCare first so tokens have distinct values
        await fetch(`${baseUrl}/api/v1/admin/theme/preset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ presetId: "warmCare", target: "both" }),
        });
        // Send a partial update changing only primaryColor and radiusCard on website, leaving all other tokens out
        const partialUpdateRes = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                websiteTheme: {
                    primaryColor: "#FF1493",
                    radiusCard: "24px",
                },
            }),
        });
        assert.equal(partialUpdateRes.status, 200);
        const partialJson = await partialUpdateRes.json();
        const updatedWebsite = partialJson.data.websiteTheme;
        // Specified fields must be updated
        assert.equal(updatedWebsite.primaryColor, "#FF1493");
        assert.equal(updatedWebsite.radiusCard, "24px");
        // Unspecified fields MUST be preserved from prior state (warmCare) and NOT wiped out
        assert.equal(updatedWebsite.actionColor, THEME_PRESETS.warmCare.websiteTheme.actionColor);
        assert.equal(updatedWebsite.secondaryColor, THEME_PRESETS.warmCare.websiteTheme.secondaryColor);
        assert.equal(updatedWebsite.radiusHero, THEME_PRESETS.warmCare.websiteTheme.radiusHero);
        assert.equal(updatedWebsite.fontFamily, THEME_PRESETS.warmCare.websiteTheme.fontFamily);
        // Admin theme must also remain intact
        assert.equal(partialJson.data.adminTheme.activePreset, "warmCare");
    });
    test("9. Admin Panel Zero-FOAC Server Injection: Serves /admin HTML with dynamic style tag and dark mode class", async () => {
        // 9a. Set midnight preset (which has mode: 'dark')
        await fetch(`${baseUrl}/api/v1/admin/theme/preset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ presetId: "midnight", target: "both" }),
        });
        const adminHtmlRes = await fetch(`${baseUrl}/admin/`);
        assert.equal(adminHtmlRes.status, 200);
        const adminHtml = await adminHtmlRes.text();
        assert.ok(adminHtml.includes('id="akeezo-dynamic-admin-theme"'), "Admin HTML must contain pre-injected dynamic theme style");
        assert.ok(adminHtml.includes("--admin-primary: #00A896"), "Admin HTML must inject midnight primary color variable");
        assert.ok(adminHtml.includes("--admin-sidebar-bg: #030E0D"), "Admin HTML must inject midnight sidebar background variable");
        assert.ok(adminHtml.includes('<html class="dark"'), "Admin HTML must include dark class on html for dark mode");
    });
    test("10. Dynamic Font URL Helper: Correctly generates Google Font URLs and filters local/system fonts", async () => {
        // 10a. System and generic fonts should return null
        assert.equal(extractPrimaryFontName("system-ui, sans-serif"), null);
        assert.equal(extractPrimaryFontName("-apple-system, BlinkMacSystemFont"), null);
        assert.equal(extractPrimaryFontName("sans-serif"), null);
        assert.equal(getGoogleFontUrl("system-ui, sans-serif"), null);
        // 10b. Bundled Lato should return null (bundled locally)
        assert.equal(extractPrimaryFontName("'Lato', sans-serif"), "Lato");
        assert.equal(getGoogleFontUrl("'Lato', sans-serif"), null);
        // 10c. Named Google web fonts should generate full stylesheet URL
        assert.equal(extractPrimaryFontName("'Open Sans', sans-serif"), "Open Sans");
        assert.equal(getGoogleFontUrl("'Open Sans', sans-serif"), "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700;800;900&display=swap");
        assert.equal(extractPrimaryFontName("'Poppins', system-ui, sans-serif"), "Poppins");
        assert.equal(getGoogleFontUrl("'Poppins', system-ui, sans-serif"), "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap");
        assert.equal(getGoogleFontUrl("Playfair Display"), "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@300;400;500;600;700;800;900&display=swap");
    });
    test("11. Footer Social Media Section Theme Control: Real-time customization, CSS injection & SSR rendering", async () => {
        // 11a. Update socialIconColor via PUT /api/v1/admin/site-settings
        const customColor = "#E11D48";
        const updateRes = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                socialIconColor: customColor,
                websiteTheme: {
                    socialIconColor: customColor,
                },
            }),
        });
        assert.equal(updateRes.status, 200);
        const updateJson = await updateRes.json();
        assert.equal(updateJson.data.socialIconColor, customColor);
        assert.equal(updateJson.data.websiteTheme.socialIconColor, customColor);
        // 11b. Public GET / renders SSR HTML with --social-icon-color CSS variable and footer social icons
        const ssrRes = await fetch(`${baseUrl}/`);
        assert.equal(ssrRes.status, 200);
        const html = await ssrRes.text();
        assert.ok(html.includes(`--social-icon-color: ${customColor}`), "SSR <style id='akeezo-dynamic-theme'> must inject custom --social-icon-color");
        assert.ok(html.includes("footer-social-icon"), "Footer must contain footer-social-icon masked elements");
        assert.ok(html.includes("footer icon-3.svg"), "Footer must contain TikTok icon");
        assert.ok(html.includes("footer icon.svg"), "Footer must contain Instagram icon");
        assert.ok(html.includes("footer icon-1.svg"), "Footer must contain Facebook icon");
        assert.ok(html.includes("footer icon-2.svg"), "Footer must contain YouTube icon");
        assert.ok(html.includes("footer icon-x.svg"), "Footer must contain X icon");
        assert.ok(html.includes("footer icon-linkedin.svg"), "Footer must contain LinkedIn icon");
        // 11c. Reset to defaults restores official brand default (#007A6C)
        const resetRes = await fetch(`${baseUrl}/api/v1/admin/theme/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ target: "website" }),
        });
        assert.equal(resetRes.status, 200);
        const resetJson = await resetRes.json();
        assert.equal(resetJson.data.socialIconColor, DEFAULT_WEBSITE_THEME.socialIconColor);
        assert.equal(resetJson.data.websiteTheme.socialIconColor, DEFAULT_WEBSITE_THEME.socialIconColor);
    });
    test("12. Confident Decisions Banner Theme Control: Real-time customization, CSS injection & Treatments SSR rendering", async () => {
        // 12a. Update confidentBannerBgColor and confidentBannerTextColor via PUT /api/v1/admin/site-settings
        const customBg = "#4F46E5";
        const customText = "#FDF4FF";
        const updateRes = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                confidentBannerBgColor: customBg,
                confidentBannerTextColor: customText,
                websiteTheme: {
                    confidentBannerBgColor: customBg,
                    confidentBannerTextColor: customText,
                },
            }),
        });
        assert.equal(updateRes.status, 200);
        const updateJson = await updateRes.json();
        assert.equal(updateJson.data.confidentBannerBgColor, customBg);
        assert.equal(updateJson.data.confidentBannerTextColor, customText);
        assert.equal(updateJson.data.websiteTheme.confidentBannerBgColor, customBg);
        assert.equal(updateJson.data.websiteTheme.confidentBannerTextColor, customText);
        // 12b. Public GET /treatments renders SSR HTML with dynamic CSS variables and confident-banner-pill
        const ssrRes = await fetch(`${baseUrl}/treatments`);
        assert.equal(ssrRes.status, 200);
        const html = await ssrRes.text();
        assert.ok(html.includes(`--confident-banner-bg: ${customBg}`), "SSR <style id='akeezo-dynamic-theme'> must inject custom --confident-banner-bg");
        assert.ok(html.includes(`--confident-banner-text: ${customText}`), "SSR <style id='akeezo-dynamic-theme'> must inject custom --confident-banner-text");
        assert.ok(html.includes("confident-banner-pill"), "Treatments page must contain confident-banner-pill");
        assert.ok(html.includes("Trusted information backed by real patient experiences."), "Must render testimonial copy");
        // 12c. Reset to defaults restores official brand defaults
        const resetRes = await fetch(`${baseUrl}/api/v1/admin/theme/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ target: "website" }),
        });
        assert.equal(resetRes.status, 200);
        const resetJson = await resetRes.json();
        assert.equal(resetJson.data.confidentBannerBgColor, DEFAULT_WEBSITE_THEME.confidentBannerBgColor);
        assert.equal(resetJson.data.websiteTheme.confidentBannerBgColor, DEFAULT_WEBSITE_THEME.confidentBannerBgColor);
        assert.equal(resetJson.data.confidentBannerTextColor, DEFAULT_WEBSITE_THEME.confidentBannerTextColor);
        assert.equal(resetJson.data.websiteTheme.confidentBannerTextColor, DEFAULT_WEBSITE_THEME.confidentBannerTextColor);
    });
    test("13. Header Navigation Theme Control: Zero hardcoded purple/violet, dynamic --nav-active and active route styling", async () => {
        // 13a. Verify public SSR pages do not contain hardcoded #8b5cf6 or #7c4de8 in navigation
        const treatmentsRes = await fetch(`${baseUrl}/treatments`);
        assert.equal(treatmentsRes.status, 200);
        const treatmentsHtml = await treatmentsRes.text();
        assert.ok(!treatmentsHtml.includes("#8b5cf6"), "Treatments HTML must not have hardcoded #8b5cf6");
        assert.ok(!treatmentsHtml.includes("#7c4de8"), "Treatments HTML must not have hardcoded #7c4de8");
        assert.ok(treatmentsHtml.includes("href=\"/treatments\""), "Must contain Treatments link");
        // 13b. Update navActiveColor via PUT /api/v1/admin/site-settings
        const customNavColor = "#059669";
        const updateRes = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                navActiveColor: customNavColor,
                websiteTheme: {
                    navActiveColor: customNavColor,
                },
            }),
        });
        assert.equal(updateRes.status, 200);
        const updateJson = await updateRes.json();
        assert.equal(updateJson.data.navActiveColor, customNavColor);
        assert.equal(updateJson.data.websiteTheme.navActiveColor, customNavColor);
        // 13c. Verify SSR injects --nav-active in dynamic style block
        const updatedRes = await fetch(`${baseUrl}/treatments`);
        const updatedHtml = await updatedRes.text();
        assert.ok(updatedHtml.includes(`--nav-active: ${customNavColor}`), "Dynamic CSS must inject custom --nav-active");
        // 13d. Reset to default restores official brand default (#007A6C)
        const resetRes = await fetch(`${baseUrl}/api/v1/admin/theme/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ target: "website" }),
        });
        assert.equal(resetRes.status, 200);
        const resetJson = await resetRes.json();
        assert.equal(resetJson.data.navActiveColor, DEFAULT_WEBSITE_THEME.navActiveColor);
        assert.equal(resetJson.data.websiteTheme.navActiveColor, DEFAULT_WEBSITE_THEME.navActiveColor);
    });
    test("14. Floating Assistant Button Theme Control: Zero hardcoded purple/violet, admin customizable and SSR dynamic", async () => {
        // 14a. Verify default SSR does not have hardcoded rgb(139, 92, 246) or rgb(124, 58, 237)
        const initialRes = await fetch(`${baseUrl}/`);
        assert.equal(initialRes.status, 200);
        const initialHtml = await initialRes.text();
        assert.ok(!initialHtml.includes("rgb(139, 92, 246)"), "Initial SSR must not contain hardcoded rgb(139, 92, 246)");
        assert.ok(!initialHtml.includes("rgb(124, 58, 237)"), "Initial SSR must not contain hardcoded rgb(124, 58, 237)");
        assert.ok(initialHtml.includes('aria-label="Chat with CMA Assistant, 1 unread message"'), "Must render Care Assistant button");
        // 14b. Customize floatingButtonBgColor and floatingButtonTextColor via PUT /api/v1/admin/site-settings
        const customButtonBg = "#2563EB";
        const customButtonText = "#FEF08A";
        const updateRes = await fetch(`${baseUrl}/api/v1/admin/site-settings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                floatingButtonBgColor: customButtonBg,
                floatingButtonTextColor: customButtonText,
                websiteTheme: {
                    floatingButtonBgColor: customButtonBg,
                    floatingButtonTextColor: customButtonText,
                },
            }),
        });
        assert.equal(updateRes.status, 200);
        const updateJson = await updateRes.json();
        assert.equal(updateJson.data.floatingButtonBgColor, customButtonBg);
        assert.equal(updateJson.data.floatingButtonTextColor, customButtonText);
        assert.equal(updateJson.data.websiteTheme.floatingButtonBgColor, customButtonBg);
        assert.equal(updateJson.data.websiteTheme.floatingButtonTextColor, customButtonText);
        // 14c. Verify SSR injects --floating-button-bg and --floating-button-text in dynamic style block and applies to button
        const updatedRes = await fetch(`${baseUrl}/`);
        const updatedHtml = await updatedRes.text();
        assert.ok(updatedHtml.includes(`--floating-button-bg: ${customButtonBg}`), "Dynamic CSS must inject custom --floating-button-bg");
        assert.ok(updatedHtml.includes(`--floating-button-text: ${customButtonText}`), "Dynamic CSS must inject custom --floating-button-text");
        assert.ok(updatedHtml.includes(customButtonBg), "HTML must reflect customized floating button background color");
        // 14d. Reset to default restores official brand default (#007A6C)
        const resetRes = await fetch(`${baseUrl}/api/v1/admin/theme/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({ target: "website" }),
        });
        assert.equal(resetRes.status, 200);
        const resetJson = await resetRes.json();
        assert.equal(resetJson.data.floatingButtonBgColor, DEFAULT_WEBSITE_THEME.floatingButtonBgColor);
        assert.equal(resetJson.data.websiteTheme.floatingButtonBgColor, DEFAULT_WEBSITE_THEME.floatingButtonBgColor);
    });
    test("15. Akeezo Complete Brand Color Palette: exact 36-color scale/muted generation, 6 neutrals, WCAG AA CTA compliance, and SSR injection", async () => {
        const tealScale = generateColorScale("#00C7BE");
        assert.deepEqual(tealScale, {
            50: "#F0FCFB",
            100: "#E0F8F7",
            200: "#BFF1EF",
            300: "#94E7E4",
            400: "#52D9D3",
            500: "#00C7BE",
            600: "#00AFA7",
            700: "#00938D",
            800: "#00736E",
            900: "#00504C",
            950: "#003431",
        });
        const orangeScale = generateColorScale("#FF6D1B");
        assert.deepEqual(orangeScale, {
            50: "#FFF6F1",
            100: "#FFEDE4",
            200: "#FFDAC6",
            300: "#FFC29F",
            400: "#FF9C64",
            500: "#FF6D1B",
            600: "#E06018",
            700: "#BD5114",
            800: "#943F10",
            900: "#662C0B",
            950: "#421C07",
        });
        const mutedTeal = generateMutedTones("#00C7BE");
        assert.deepEqual(mutedTeal, {
            10: "#0DC0B8",
            20: "#1AB9B2",
            30: "#26B2AB",
            40: "#33ABA5",
            50: "#40A49F",
            60: "#4D9C99",
            70: "#5A9593",
        });
        const mutedOrange = generateMutedTones("#FF6D1B");
        assert.deepEqual(mutedOrange, {
            10: "#F26F25",
            20: "#E6712F",
            30: "#D97339",
            40: "#CC7543",
            50: "#C0764E",
            60: "#B37858",
            70: "#A67A62",
        });
        // Classic defaults must match the Akeezo specification & neutrals
        assert.equal(DEFAULT_WEBSITE_THEME.primaryColor, "#00C7BE");
        assert.equal(DEFAULT_WEBSITE_THEME.secondaryColor, "#FF6D1B");
        assert.equal(DEFAULT_WEBSITE_THEME.actionColor, "#00736E");
        assert.equal(DEFAULT_WEBSITE_THEME.actionHoverColor, "#00504C");
        assert.equal(DEFAULT_WEBSITE_THEME.actionAccentColor, "#BD5114");
        assert.equal(DEFAULT_WEBSITE_THEME.backgroundColor, AKEEZO_NEUTRALS.softSurface);
        assert.equal(DEFAULT_WEBSITE_THEME.surfaceColor, AKEEZO_NEUTRALS.pureWhite);
        assert.equal(DEFAULT_WEBSITE_THEME.headingColor, AKEEZO_NEUTRALS.primaryInk);
        assert.equal(DEFAULT_WEBSITE_THEME.textColor, AKEEZO_NEUTRALS.slate);
        assert.equal(DEFAULT_WEBSITE_THEME.textMutedColor, AKEEZO_NEUTRALS.mutedGray);
        assert.equal(DEFAULT_WEBSITE_THEME.borderColor, AKEEZO_NEUTRALS.border);
        // WCAG AA check (>= 4.5:1 white text on Teal 800 & Orange 700, even for arbitrary brand colors)
        assert.ok(getWcagContrastRatio("#FFFFFF", DEFAULT_WEBSITE_THEME.actionColor) >= 4.5);
        assert.ok(getWcagContrastRatio("#FFFFFF", DEFAULT_WEBSITE_THEME.actionAccentColor) >= 4.5);
        const customDerived = deriveHarmonizedThemeTokens({
            primaryColor: "#0EA5E9",
            secondaryColor: "#F43F5E",
            mode: "light",
        });
        assert.ok(getWcagContrastRatio("#FFFFFF", customDerived.websiteTheme.actionColor) >= 4.5);
        assert.ok(getWcagContrastRatio("#FFFFFF", customDerived.websiteTheme.actionAccentColor) >= 4.5);
        const css = generateWebsiteThemeCss(DEFAULT_WEBSITE_THEME);
        assert.ok(css.includes("--akeezo-teal-800: #00736E;"));
        assert.ok(css.includes("--akeezo-orange-700: #BD5114;"));
        assert.ok(css.includes("--akeezo-ink: #131F24;"));
        assert.ok(css.includes("--background: #F6FAFA;"));
    });
});
