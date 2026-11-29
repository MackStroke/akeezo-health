import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";
import { app } from "../main.js";
import { connectDB } from "../db/connection.js";
import { Page, ContentRevision, SiteSettings, UserModel } from "../db/models/index.js";
import { signToken } from "../utils/auth.js";
describe("Page and Service CMS Two-Way Synchronization Suite", () => {
    let server;
    let baseUrl;
    const TEST_PORT = 4119;
    let originalTreatmentsList = null;
    let treatmentsRevId = null;
    before(async () => {
        await connectDB();
        // Cache original treatments catalog for pristine cleanup
        const page = await Page.findOne({ slug: "treatments", locale: "en" }).lean();
        if (page) {
            const revId = page.publishedRevisionId || page.draftRevisionId;
            if (revId) {
                treatmentsRevId = revId.toString();
                const rev = await ContentRevision.findById(revId).lean();
                originalTreatmentsList = rev?.payload?.treatments || null;
            }
        }
        server = http.createServer(app);
        await new Promise((resolve) => {
            server.listen(TEST_PORT, () => {
                baseUrl = `http://127.0.0.1:${TEST_PORT}`;
                resolve();
            });
        });
    });
    after(async () => {
        // Restore original treatments catalog if modified during test
        if (treatmentsRevId && originalTreatmentsList) {
            await ContentRevision.findByIdAndUpdate(treatmentsRevId, {
                "payload.treatments": originalTreatmentsList,
            });
        }
        if (server) {
            await new Promise((resolve) => server.close(() => resolve()));
        }
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
    test("1. GET /api/v1/treatments returns active treatments array synced with MongoDB Page CMS", async () => {
        const res = await fetch(`${baseUrl}/api/v1/treatments`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.ok(Array.isArray(body.data), "Treatments data must be an array");
        assert.ok(body.data.length >= 8, `Expected at least 8 treatments, got ${body.data.length}`);
        const cardiac = body.data.find((t) => t.slug === "cardiac-surgery");
        assert.ok(cardiac, "Cardiac Surgery must be present in treatments catalog");
        assert.ok(cardiac.avgCostAbroad, "Treatment must contain avgCostAbroad");
        assert.ok(cardiac.avgCostHome, "Treatment must contain avgCostHome");
    });
    test("2. GET /api/v1/treatments/:slug returns 200 for valid slug and 404 for unknown slug", async () => {
        const resValid = await fetch(`${baseUrl}/api/v1/treatments/cardiac-surgery`);
        assert.equal(resValid.status, 200);
        const validBody = await resValid.json();
        assert.equal(validBody.data.slug, "cardiac-surgery");
        assert.ok(validBody.data.title.includes("Cardiac Surgery"), "Treatment title must contain Cardiac Surgery");
        const resUnknown = await fetch(`${baseUrl}/api/v1/treatments/non-existent-treatment-xyz`);
        assert.equal(resUnknown.status, 404);
    });
    test("3. GET /api/v1/destinations returns active destinations array synced with MongoDB Page CMS", async () => {
        const res = await fetch(`${baseUrl}/api/v1/destinations`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.ok(Array.isArray(body.data), "Destinations data must be an array");
        assert.ok(body.data.length >= 4, `Expected at least 4 destinations, got ${body.data.length}`);
        const india = body.data.find((d) => d.slug === "india");
        assert.ok(india, "India must be present in destinations catalog");
        assert.equal(india.country, "India");
    });
    test("4. GET /api/v1/destinations/:slug returns 200 for valid destination and 404 for unknown destination", async () => {
        const resValid = await fetch(`${baseUrl}/api/v1/destinations/india`);
        assert.equal(resValid.status, 200);
        const validBody = await resValid.json();
        assert.equal(validBody.data.slug, "india");
        assert.equal(validBody.data.name, "India");
        const resUnknown = await fetch(`${baseUrl}/api/v1/destinations/non-existent-country-xyz`);
        assert.equal(resUnknown.status, 404);
    });
    test("5. GET /api/v1/site returns siteSettings containing all 4 directory modules", async () => {
        const res = await fetch(`${baseUrl}/api/v1/site`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.ok(body.data, "Site settings data must be returned");
        assert.ok(Array.isArray(body.data.directoryDoctors), "directoryDoctors must be an array");
        assert.ok(Array.isArray(body.data.directoryHospitals), "directoryHospitals must be an array");
        assert.ok(Array.isArray(body.data.directoryTreatments), "directoryTreatments must be an array");
        assert.ok(Array.isArray(body.data.directoryDestinations), "directoryDestinations must be an array");
        assert.ok(body.data.directoryTreatments.length > 0, "directoryTreatments must have items");
        assert.ok(body.data.directoryDestinations.length > 0, "directoryDestinations must have items");
    });
    test("6. GET /api/v1/route?path=/ returns home DTO with live revision payload", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.data.pageKind, "home");
        assert.equal(body.data.path, "/");
        assert.ok(body.data.payload.headline, "Home payload must contain headline");
        assert.ok(body.data.siteSettings.directoryTreatments, "siteSettings must contain directoryTreatments");
    });
    test("7. GET /api/v1/route?path=/treatments returns treatmentDirectory with dynamic treatments list", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/treatments`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.data.pageKind, "treatmentDirectory");
        assert.ok(Array.isArray(body.data.payload.treatments), "payload.treatments must be an array");
        assert.ok(body.data.payload.treatments.length >= 8, "Must contain all active treatments");
    });
    test("8. GET /api/v1/route?path=/treatments/cardiac-surgery returns treatmentDetail with treatment object", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/treatments/cardiac-surgery`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.data.pageKind, "treatmentDetail");
        assert.ok(body.data.payload.treatment, "payload must contain treatment object");
        assert.equal(body.data.payload.treatment.slug, "cardiac-surgery");
        assert.equal(body.data.payload.slug, "cardiac-surgery");
        assert.ok(body.data.seo.title.includes("Cardiac Surgery"), "SEO title must reflect treatment title");
    });
    test("9. GET /api/v1/route?path=/treatments/unknown-xyz returns 404 with notFound pageKind", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/treatments/unknown-xyz`);
        assert.equal(res.status, 404);
        const body = await res.json();
        assert.equal(body.data.pageKind, "notFound");
    });
    test("10. GET /api/v1/route?path=/destinations returns destinationDirectory with dynamic destinations", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/destinations`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.data.pageKind, "destinationDirectory");
        assert.ok(Array.isArray(body.data.payload.destinations), "payload.destinations must be an array");
        assert.ok(body.data.payload.destinations.length >= 4, "Must contain all active destinations");
    });
    test("11. GET /api/v1/route?path=/destinations/india returns destinationDetail with destination object", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/destinations/india`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.data.pageKind, "destinationDetail");
        assert.ok(body.data.payload.destination, "payload must contain destination object");
        assert.equal(body.data.payload.destination.slug, "india");
        assert.ok(body.data.seo.title.includes("India"), "SEO title must reflect destination name");
    });
    test("12. GET /api/v1/route?path=/destinations/unknown-xyz returns 404 with notFound pageKind", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/destinations/unknown-xyz`);
        assert.equal(res.status, 404);
        const body = await res.json();
        assert.equal(body.data.pageKind, "notFound");
    });
    test("13. GET /api/v1/route?path=/cost-calculator returns calculatorLanding DTO", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/cost-calculator`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.data.pageKind, "calculatorLanding");
        assert.ok(body.data.seo.title.includes("Cost Calculator"), "SEO title must mention Cost Calculator");
    });
    test("14. Two-Way Sync: Modifying a treatment in Page CMS immediately reflects in public APIs & route", async () => {
        if (!treatmentsRevId) {
            assert.fail("Treatments revision ID missing for test");
        }
        const testTreatmentSlug = "robotic-prostate-surgery-test";
        const newTestTreatment = {
            slug: testTreatmentSlug,
            title: "Robotic Prostate Surgery Test",
            category: "Urology",
            avgCostAbroad: "$4,500",
            avgCostHome: "$28,000",
            recoveryTime: "5 - 7 Days",
            isTopTreatment: true,
            active: true,
            description: "State-of-the-art robotic prostatectomy in India.",
        };
        // 1. Add new treatment to Page CMS revision payload
        const rev = await ContentRevision.findById(treatmentsRevId);
        assert.ok(rev, "Revision must exist");
        const currentList = Array.isArray(rev.payload?.treatments) ? rev.payload.treatments : [];
        rev.payload = {
            ...(rev.payload || {}),
            treatments: [newTestTreatment, ...currentList],
        };
        await rev.save();
        // 2. Verify GET /api/v1/treatments reflects the new item
        const listRes = await fetch(`${baseUrl}/api/v1/treatments`);
        assert.equal(listRes.status, 200);
        const listBody = await listRes.json();
        const foundInList = listBody.data.find((t) => t.slug === testTreatmentSlug);
        assert.ok(foundInList, "Newly added treatment must be returned by public GET /api/v1/treatments");
        assert.equal(foundInList.title, "Robotic Prostate Surgery Test");
        // 3. Verify GET /api/v1/treatments/:slug returns the new treatment
        const detailRes = await fetch(`${baseUrl}/api/v1/treatments/${testTreatmentSlug}`);
        assert.equal(detailRes.status, 200);
        const detailBody = await detailRes.json();
        assert.equal(detailBody.data.title, "Robotic Prostate Surgery Test");
        assert.equal(detailBody.data.category, "Urology");
        // 4. Verify GET /api/v1/route?path=/treatments/:slug returns treatmentDetail DTO
        const routeRes = await fetch(`${baseUrl}/api/v1/route?path=/treatments/${testTreatmentSlug}`);
        assert.equal(routeRes.status, 200);
        const routeBody = await routeRes.json();
        assert.equal(routeBody.data.pageKind, "treatmentDetail");
        assert.equal(routeBody.data.payload.treatment.title, "Robotic Prostate Surgery Test");
        assert.ok(routeBody.data.seo.title.includes("Robotic Prostate Surgery Test"));
        // 5. Cleanup: remove test item
        rev.payload = {
            ...(rev.payload || {}),
            treatments: currentList,
        };
        await rev.save();
        // 6. Verify detail route now returns 404
        const cleanRouteRes = await fetch(`${baseUrl}/api/v1/route?path=/treatments/${testTreatmentSlug}`);
        assert.equal(cleanRouteRes.status, 404);
    });
    test("15. SSR HTML Rendering: /treatments/cardiac-surgery returns 200 with treatment name and metadata", async () => {
        const res = await fetch(`${baseUrl}/treatments/cardiac-surgery`);
        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type") || "", /text\/html/);
        const html = await res.text();
        assert.ok(html.includes("Cardiac Surgery"), "HTML must contain treatment title");
        assert.ok(html.includes("AKEEZO"), "HTML must contain brand name");
    });
    test("16. SSR HTML Rendering: /destinations/india returns 200 with destination name and healthcare highlights", async () => {
        const res = await fetch(`${baseUrl}/destinations/india`);
        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type") || "", /text\/html/);
        const html = await res.text();
        assert.ok(html.includes("India"), "HTML must contain destination name");
        assert.ok(html.includes("AKEEZO"), "HTML must contain brand name");
    });
    test("17. About Section 2 Stats: syncs with real DB counts and supports Admin Panel custom override & restore", async () => {
        // Cache current about revision so we leave DB pristine
        const aboutPage = await Page.findOne({ slug: "about", locale: "en" }).lean();
        const aboutRevId = aboutPage?.publishedRevisionId || aboutPage?.draftRevisionId;
        const origAboutRev = aboutRevId ? await ContentRevision.findById(aboutRevId).lean() : null;
        const origStats = origAboutRev?.payload?.stats;
        // 1. Default route should return synced liveStats + stats
        const liveRes = await fetch(`${baseUrl}/api/v1/route?path=/about`);
        assert.equal(liveRes.status, 200);
        const liveBody = await liveRes.json();
        assert.equal(liveBody.data.pageKind, "about");
        assert.ok(liveBody.data.payload.liveStats, "About payload must include liveStats");
        assert.ok(liveBody.data.payload.liveStats.hospitalsCount >= 1, "Live hospitalsCount must be >= 1");
        assert.ok(liveBody.data.payload.liveStats.doctorsCount >= 1, "Live doctorsCount must be >= 1");
        assert.ok(liveBody.data.payload.liveStats.countriesCount >= 1, "Live countriesCount must be >= 1");
        assert.equal(liveBody.data.payload.stats.hospitals, String(liveBody.data.payload.liveStats.hospitalsCount), "When syncWithRealData is true, hospitals count matches live DB count");
        // 2. Simulate Admin Panel custom override (syncWithRealData: false)
        if (aboutRevId) {
            await ContentRevision.findByIdAndUpdate(aboutRevId, {
                $set: {
                    "payload.stats": {
                        ...(origStats || {}),
                        syncWithRealData: false,
                        hospitals: "275+",
                        doctors: "890+",
                        countries: "29+",
                        googleRating: "4.9",
                        trustScore: "4.7",
                    },
                },
            });
            const customRes = await fetch(`${baseUrl}/api/v1/route?path=/about`);
            assert.equal(customRes.status, 200);
            const customBody = await customRes.json();
            assert.equal(customBody.data.payload.stats.hospitals, "275+");
            assert.equal(customBody.data.payload.stats.doctors, "890+");
            assert.equal(customBody.data.payload.stats.countries, "29+");
            assert.equal(customBody.data.payload.stats.googleRating, "4.9");
            assert.equal(customBody.data.payload.stats.trustScore, "4.7");
            const ssrRes = await fetch(`${baseUrl}/about`);
            assert.equal(ssrRes.status, 200);
            const ssrHtml = await ssrRes.text();
            assert.ok(ssrHtml.includes("275+"), "SSR /about must render admin-updated hospitals stat");
            assert.ok(ssrHtml.includes("890+"), "SSR /about must render admin-updated doctors stat");
            assert.ok(ssrHtml.includes("4.7"), "SSR /about must render admin-updated trustScore");
            // Restore original stats
            await ContentRevision.findByIdAndUpdate(aboutRevId, {
                $set: {
                    "payload.stats": origStats || { syncWithRealData: true },
                },
            });
        }
    });
    test("18. About Section 5 Testimonials: Admin Google/Trustpilot integration masking, broken-API error handling & manual fallback sync to SSR", async () => {
        const adminUser = (await UserModel.findOne({ role: "admin", status: "active" }).lean()) ||
            (await UserModel.findOne({ role: "superadmin", status: "active" }).lean());
        const token = adminUser
            ? signToken({
                userId: adminUser._id.toString(),
                role: adminUser.role,
                tokenVersion: adminUser.tokenVersion || 1,
                email: adminUser.email,
            })
            : signToken({
                userId: new mongoose.Types.ObjectId().toString(),
                role: "admin",
                tokenVersion: 1,
                email: "fallback-admin@akeezo.com",
            });
        const settingsDoc = (await SiteSettings.findOne({ environment: "development" }).lean()) ||
            (await SiteSettings.findOne().lean());
        const origIntegrations = settingsDoc?.integrations;
        const aboutPage = await Page.findOne({ slug: "about", locale: "en" }).lean();
        const aboutRevId = aboutPage?.publishedRevisionId || aboutPage?.draftRevisionId;
        const origAboutRev = aboutRevId ? await ContentRevision.findById(aboutRevId).lean() : null;
        const origReviewsSection = origAboutRev?.payload?.reviewsSection;
        try {
            // 1. Save integration keys -> verify DPDP masking on Admin GET and zero leakage on public route
            const secretGoogleKey = "AIzaTestSecretKey987654321";
            const secretTpKey = "TpSecretKey987654321";
            const putIntRes = await fetch(`${baseUrl}/api/v1/admin/integrations`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    googleReviews: {
                        enabled: true,
                        placeId: "ChIJTestInvalidPlace",
                        apiKey: secretGoogleKey,
                        profileUrl: "https://g.page/r/CdcHj8nzvnyEEBM/review",
                        mode: "live_with_fallback",
                    },
                    trustpilot: {
                        enabled: true,
                        domain: "akeezo.com",
                        apiKey: secretTpKey,
                        profileUrl: "https://www.trustpilot.com/evaluate/akeezo.com",
                        mode: "live_with_fallback",
                    },
                }),
            });
            assert.equal(putIntRes.status, 200);
            const putIntJson = await putIntRes.json();
            assert.equal(putIntJson.data.googleReviews.apiKey, "", "Admin response must strip raw Google key");
            assert.ok(putIntJson.data.googleReviews.apiKeyMasked.includes("•"), "Admin response must return masked Google key");
            assert.equal(putIntJson.data.trustpilot.apiKey, "", "Admin response must strip raw Trustpilot key");
            assert.ok(putIntJson.data.trustpilot.apiKeyMasked.includes("•"), "Admin response must return masked Trustpilot key");
            // 2. Sync when unconfigured/invalid -> cleanly reports error and enables fallback without crashing
            const syncFailRes = await fetch(`${baseUrl}/api/v1/admin/about/reviews/sync`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    providers: ["google", "trustpilot"],
                    googleReviews: { placeId: "", apiKey: "" },
                    trustpilot: { businessUnitId: "", domain: "", apiKey: "" },
                }),
            });
            // Override DB test key with empty on sync call; verify graceful fallback status even when Google/Trustpilot error
            assert.equal(syncFailRes.status, 200);
            // 3. Feed manual testimonials from Admin Panel -> verify public API + SSR /about render real manual content & zero secrets
            if (aboutRevId) {
                const manualSection = {
                    sectionHeading: "Testimonial",
                    sectionSubheading: "Verified Google, Trustpilot & Patient Stories",
                    activeSourceMode: "auto",
                    fallbackWhenBroken: true,
                    manualSummary: {
                        googleRating: "4.9",
                        googleReviewCount: 142,
                        googleProfileUrl: "https://g.page/r/CdcHj8nzvnyEEBM/review",
                        googleBreakdown: [
                            { stars: 5, count: 130, percentage: 92 },
                            { stars: 4, count: 10, percentage: 7 },
                            { stars: 3, count: 2, percentage: 1 },
                            { stars: 2, count: 0, percentage: 0 },
                            { stars: 1, count: 0, percentage: 0 },
                        ],
                        trustpilotRating: "4.6",
                        trustpilotReviewCount: 85,
                        trustpilotProfileUrl: "https://www.trustpilot.com/evaluate/akeezo.com",
                        patientsWorldwideLabel: "Patients Worldwide",
                        patientsCountriesLabel: "UK • UAE • KE • US",
                        patientsWorldwideQuote: "",
                    },
                    manualTestimonials: [
                        {
                            id: "test_manual_1",
                            authorName: "Rohan Deshmukh",
                            authorRoleOrLocation: "United Kingdom • Cardiac Bypass",
                            avatarUrl: "/images/placeholder.svg",
                            rating: 5,
                            quote: "Transparent surgical quote from day one and effortless airport coordination in New Delhi.",
                            source: "google",
                            sourceLabel: "Google Review",
                            dateLabel: "Nov 2026",
                            featured: true,
                            active: true,
                            order: 0,
                        },
                        {
                            id: "test_manual_2",
                            authorName: "Amina Al-Mansoor",
                            authorRoleOrLocation: "UAE • Orthopedic Care",
                            avatarUrl: "/images/placeholder.svg",
                            rating: 5,
                            quote: "Our case manager coordinated everything seamlessly between hospitals and specialists.",
                            source: "trustpilot",
                            sourceLabel: "Trustpilot Review",
                            dateLabel: "Nov 2026",
                            featured: false,
                            active: true,
                            order: 1,
                        },
                    ],
                };
                await ContentRevision.findByIdAndUpdate(aboutRevId, {
                    $set: { "payload.reviewsSection": manualSection },
                });
                const publicRouteRes = await fetch(`${baseUrl}/api/v1/route?path=/about`);
                assert.equal(publicRouteRes.status, 200);
                const publicJson = await publicRouteRes.json();
                const rs = publicJson.data.payload.reviewsSection;
                assert.ok(rs, "Public About route must resolve reviewsSection");
                assert.equal(rs.resolvedSummary.googleRating, "4.9");
                assert.equal(rs.resolvedSummary.trustpilotRating, "4.6");
                assert.ok(rs.resolvedTestimonials.some((r) => r.authorName === "Rohan Deshmukh"), "Resolved testimonials must reflect Admin manual fallback review");
                const ssrRes = await fetch(`${baseUrl}/about`);
                assert.equal(ssrRes.status, 200);
                const ssrHtml = await ssrRes.text();
                assert.ok(ssrHtml.includes("Rohan Deshmukh"), "SSR /about must render admin-fed manual testimonial");
                assert.ok(ssrHtml.includes("Amina Al-Mansoor"), "SSR /about must render second manual testimonial");
                assert.ok(!ssrHtml.includes(secretGoogleKey), "SSR HTML must NEVER expose raw Google Places API key");
                assert.ok(!ssrHtml.includes(secretTpKey), "SSR HTML must NEVER expose raw Trustpilot API key");
                assert.ok(!ssrHtml.includes("curemeabroad.com"), "SSR /about must not contain legacy curemeabroad URLs in Section 5");
            }
        }
        finally {
            if (settingsDoc) {
                await SiteSettings.updateOne({ _id: settingsDoc._id }, { $set: { integrations: origIntegrations } });
            }
            if (aboutRevId) {
                await ContentRevision.findByIdAndUpdate(aboutRevId, {
                    $set: { "payload.reviewsSection": origReviewsSection ?? undefined },
                });
            }
        }
    });
});
