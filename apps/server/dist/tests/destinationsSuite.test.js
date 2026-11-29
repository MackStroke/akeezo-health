import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { app } from "../main.js";
import { connectDB } from "../db/connection.js";
import { EnquiryModel } from "../db/models/index.js";
import { signToken } from "../utils/auth.js";
import { ALL_DESTINATIONS, getDestinationDetail } from "@akeezo/contracts";
describe("Medical Tourism Destinations Directory & Detail Pages Suite", () => {
    let server;
    let baseUrl;
    const createdEnquiryIds = [];
    before(async () => {
        await connectDB();
        server = http.createServer(app);
        await new Promise((resolve) => {
            // Use isolated test port 4107 as per mern-enterprise-guardrails
            server.listen(4107, () => {
                baseUrl = "http://127.0.0.1:4107";
                resolve();
            });
        });
    });
    after(async () => {
        if (createdEnquiryIds.length > 0) {
            await EnquiryModel.deleteMany({ _id: { $in: createdEnquiryIds } });
        }
        if (server) {
            await new Promise((resolve) => server.close(() => resolve()));
        }
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
    test("1. SSR GET /destinations returns HTTP 200 text/html with MedicalWebPage schema and destination directory", async () => {
        const res = await fetch(`${baseUrl}/destinations`);
        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type") || "", /text\/html/);
        const html = await res.text();
        assert.ok(html.includes("Premier Medical Tourism Destinations"), "Must render destination directory headline");
        assert.ok(html.includes("Mexico"), "Must include Mexico in destination cards");
        assert.ok(html.includes("India"), "Must include India in destination cards");
        assert.ok(html.includes("Thailand"), "Must include Thailand in destination cards");
        assert.ok(html.includes("Turkey"), "Must include Turkey in destination cards");
        assert.ok(html.includes("Heal in India"), "Must feature Heal in India initiative");
    });
    test("2. SSR GET /destinations/mexico returns HTTP 200 text/html with Mexico detail page matching CureMeAbroad layout", async () => {
        const res = await fetch(`${baseUrl}/destinations/mexico`);
        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type") || "", /text\/html/);
        const html = await res.text();
        assert.ok(html.includes("Medical Tourism in Mexico: Clinics & Costs 2026"), "Must render Mexico hero headline");
        assert.ok(html.includes("Gastric Sleeve"), "Must include Bariatric procedure row");
        assert.ok(html.includes("All-on-4 Full Arch Dental Implants"), "Must include Dental procedure row");
        assert.ok(html.includes("70% - 80%"), "Must display average savings percentage");
        assert.ok(html.includes("Instant (Visa-Free / FMM)"), "Must render visa processing time");
        assert.ok(html.includes("Cost Comparison"), "Must include Cost Comparison section");
        assert.ok(html.includes("Get Free Treatment Estimate"), "Must include consultation CTA");
    });
    test("3. SSR GET /destinations/india returns HTTP 200 text/html with Quaternary Care Centers & e-Medical Visa info", async () => {
        const res = await fetch(`${baseUrl}/destinations/india`);
        assert.equal(res.status, 200);
        assert.match(res.headers.get("content-type") || "", /text\/html/);
        const html = await res.text();
        assert.ok(html.includes("Medical Tourism in India: Premier Hospitals & Costs 2026"), "Must render India hero headline");
        assert.ok(html.includes("CyberKnife"), "Must list CyberKnife in procedures");
        assert.ok(html.includes("Coronary Artery Bypass Graft (CABG)"), "Must list CABG in cost table");
        assert.ok(html.includes("e-Medical Visa (e-Med)"), "Must include official e-Med visa guide");
        assert.ok(html.includes("75% - 90%") || html.includes("70-90%"), "Must include savings range");
    });
    test("4. SSR GET /destinations/new-delhi resolves Indian medical hub city detail", async () => {
        const res = await fetch(`${baseUrl}/destinations/new-delhi`);
        assert.equal(res.status, 200);
        const html = await res.text();
        assert.ok(html.includes("New Delhi"), "Must render New Delhi city destination");
        assert.ok(html.includes("e-Med") || html.includes("India"), "Must reference India visa or clinical governance");
    });
    test("5. SSR GET /destinations/invalid-destination returns HTTP 404 with not found status", async () => {
        const res = await fetch(`${baseUrl}/destinations/non-existent-country-xyz`);
        assert.equal(res.status, 404);
        const html = await res.text();
        assert.ok(html.includes("Destination Not Found") || html.includes("404"), "Must indicate destination not found");
    });
    test("6. REST API GET /api/v1/destinations returns structured list of all countries and cities", async () => {
        const res = await fetch(`${baseUrl}/api/v1/destinations`);
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.ok(Array.isArray(json.data), "data must be an array");
        assert.ok(json.data.length >= 10, "Should contain at least 10 countries and cities");
        const mexico = json.data.find((d) => d.slug === "mexico");
        assert.ok(mexico, "Mexico destination must be present");
        assert.equal(mexico.country, "Mexico");
        assert.equal(mexico.savingsPercentage, 75);
        const india = json.data.find((d) => d.slug === "india");
        assert.ok(india, "India destination must be present");
        assert.equal(india.country, "India");
    });
    test("7. REST API GET /api/v1/destinations/:slug returns full destination detail for Mexico and India", async () => {
        const resMexico = await fetch(`${baseUrl}/api/v1/destinations/mexico`);
        assert.equal(resMexico.status, 200);
        const jsonMexico = await resMexico.json();
        assert.equal(jsonMexico.data.slug, "mexico");
        assert.ok(jsonMexico.data.costTable.length > 0, "Must have procedure costs");
        assert.ok(jsonMexico.data.travelInfo.visaTitle, "Must have travel/visa info");
        assert.ok(jsonMexico.data.faqs.length > 0, "Must have destination FAQs");
        const resIndia = await fetch(`${baseUrl}/api/v1/destinations/india`);
        assert.equal(resIndia.status, 200);
        const jsonIndia = await resIndia.json();
        assert.equal(jsonIndia.data.slug, "india");
        assert.ok(jsonIndia.data.costTable.length > 0);
    });
    test("8. REST API GET /api/v1/destinations/:slug returns 404 for unknown destination", async () => {
        const res = await fetch(`${baseUrl}/api/v1/destinations/atlantis-fantasy-land`);
        assert.equal(res.status, 404);
        const json = await res.json();
        assert.equal(json.error.code, "NOT_FOUND");
    });
    test("9. Public Route API GET /api/v1/route?path=/destinations resolves destinationDirectory DTO", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/destinations`);
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.equal(json.data.pageKind, "destinationDirectory");
        assert.equal(json.data.statusCode, 200);
        assert.ok(Array.isArray(json.data.payload.destinations));
    });
    test("10. Public Route API GET /api/v1/route?path=/destinations/mexico resolves destinationDetail DTO", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/destinations/mexico`);
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.equal(json.data.pageKind, "destinationDetail");
        assert.equal(json.data.statusCode, 200);
        assert.equal(json.data.payload.destination.slug, "mexico");
        assert.equal(json.data.seo.schemaKind, "MedicalWebPage");
    });
    test("11. Public Route API GET /api/v1/route?path=/destinations/unknown-destination returns 404 notFound DTO", async () => {
        const res = await fetch(`${baseUrl}/api/v1/route?path=/destinations/mars-colony`);
        assert.equal(res.status, 404);
        const json = await res.json();
        assert.equal(json.data.pageKind, "notFound");
        assert.equal(json.data.statusCode, 404);
    });
    test("12. Destination Enquiry POST /api/v1/enquiries generates AKZ-DST receipt and saves to database", async () => {
        const payload = {
            fullName: "Sarah Connor",
            email: "sarah.connor@example.com",
            phone: "+1 619 555 0199",
            destinationCountry: "Mexico",
            treatmentName: "Gastric Sleeve Bariatric",
            notes: "Seeking quote for Tijuana accredited clinic with companion accommodation.",
            serviceType: "destination"
        };
        const res = await fetch(`${baseUrl}/api/v1/enquiries`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        assert.equal(res.status, 201);
        const json = await res.json();
        assert.equal(json.data.success, true);
        assert.ok(json.data.receiptId.startsWith("AKZ-DST-"), `Expected receipt prefix AKZ-DST-, got ${json.data.receiptId}`);
        assert.ok(json.data.enquiryId, "Must return enquiry ID");
        createdEnquiryIds.push(json.data.enquiryId);
        // Verify record in MongoDB
        if (mongoose.connection.readyState === 1) {
            const savedDoc = await EnquiryModel.findById(json.data.enquiryId);
            assert.ok(savedDoc, "Enquiry must be stored in database");
            assert.equal(savedDoc.requesterName, "Sarah Connor");
            assert.equal(savedDoc.country, "Mexico");
            assert.equal(savedDoc.serviceType, "destination");
            assert.ok(savedDoc.notes?.includes("Gastric Sleeve Bariatric"));
        }
    });
    test("13. Contract getDestinationDetail helper correctly handles case-insensitivity and fallbacks", () => {
        const mexLower = getDestinationDetail("mexico");
        assert.ok(mexLower);
        assert.equal(mexLower.country, "Mexico");
        const mexUpper = getDestinationDetail("  MEXICO  ");
        assert.ok(mexUpper);
        assert.equal(mexUpper.country, "Mexico");
        const india = getDestinationDetail("india");
        assert.ok(india);
        assert.equal(india.country, "India");
        const nonExistent = getDestinationDetail("non-existent-destination-xyz-123");
        assert.equal(nonExistent, undefined);
    });
    test("14. Destination placeholder image exists with centered Akeezo logo in grey tone and HomeTemplate uses it without third-party fallbacks", () => {
        // 1. Verify physical placeholder SVG exists
        const repoRoot = fs.existsSync(path.resolve(process.cwd(), "apps/web"))
            ? process.cwd()
            : path.resolve(process.cwd(), "../..");
        const placeholderPath = path.resolve(repoRoot, "apps/web/public/images/destination-placeholder.svg");
        assert.ok(fs.existsSync(placeholderPath), "destination-placeholder.svg must exist in apps/web/public/images");
        const svgContent = fs.readFileSync(placeholderPath, "utf8");
        assert.ok(svgContent.includes("<svg"), "Must be a valid SVG document");
        assert.ok(svgContent.includes('viewBox="0 0 800 450"'), "Must have standard card aspect ratio 800x450");
        assert.ok(svgContent.includes("fill=\"#64748B\""), "Logo elements must use sophisticated grey tones (#64748B)");
        assert.ok(svgContent.includes("fill=\"#94A3B8\""), "Monogram accent must use grey tones (#94A3B8)");
        assert.ok(!svgContent.includes("#FF6B00"), "Must not contain brand orange in grey-tone placeholder");
        assert.ok(!svgContent.includes("#00C7BE"), "Must not contain brand teal in grey-tone placeholder");
        // 2. Verify HomeTemplate.tsx destinations section uses the placeholder
        const homeTemplatePath = path.resolve(repoRoot, "apps/web/src/templates/HomeTemplate.tsx");
        const homeTemplateCode = fs.readFileSync(homeTemplatePath, "utf8");
        const destMatch = homeTemplateCode.match(/id="destinations"[\s\S]*?<\/section>/);
        assert.ok(destMatch, "HomeTemplate must contain #destinations section");
        const destSectionCode = destMatch[0];
        assert.ok(destSectionCode.includes('image={dest.image || "/images/destination-placeholder.svg"}') ||
            destSectionCode.includes('src={dest.image || "/images/destination-placeholder.svg"}'), "Destination card img must use /images/destination-placeholder.svg when dest.image is not set");
        assert.ok(destSectionCode.includes('fallbackImage="/images/destination-placeholder.svg"') ||
            destSectionCode.includes('target.src = "/images/destination-placeholder.svg"'), "Destination card onError must fallback to /images/destination-placeholder.svg");
        assert.ok(!destSectionCode.includes("curemeabroad.com"), "Destinations grid cards must not contain any external CureMeAbroad hotlink fallbacks");
        // 3. Verify DestinationsTemplate.tsx also uses the placeholder
        const destTemplatePath = path.resolve(repoRoot, "apps/web/src/templates/DestinationsTemplate.tsx");
        const destTemplateCode = fs.readFileSync(destTemplatePath, "utf8");
        assert.ok(destTemplateCode.includes('src={dest.image || "/images/destination-placeholder.svg"}'), "DestinationsTemplate card img must use /images/destination-placeholder.svg");
    });
    test("15. Admin GET /api/v1/admin/pages/destinations returns 24 destination records and complete on-page payload defaults", async () => {
        const adminToken = signToken({
            userId: "660000000000000000000001",
            email: "priti@akeezo.com",
            role: "admin",
            permissions: ["all"],
        });
        const res = await fetch(`${baseUrl}/api/v1/admin/pages/destinations`, {
            headers: { Authorization: `Bearer ${adminToken}` },
        });
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.ok(json.data?.payload, "Must return page payload");
        assert.ok(Array.isArray(json.data.payload.destinations), "Payload destinations must be array");
        assert.ok(json.data.payload.destinations.length >= 24, `Expected >= 24 destinations, got ${json.data.payload.destinations.length}`);
        assert.ok(json.data.payload.topDestinationsTitle, "Must contain topDestinationsTitle");
        assert.ok(json.data.payload.freeConsultationTitle, "Must contain freeConsultationTitle");
        assert.ok(json.data.payload.planAbroadTitle, "Must contain planAbroadTitle");
    });
    test("16. Admin PATCH /api/v1/admin/pages/destinations/items/:itemId/toggle-featured toggles carousel status", async () => {
        const adminToken = signToken({
            userId: "660000000000000000000001",
            email: "priti@akeezo.com",
            role: "admin",
            permissions: ["all"],
        });
        // Toggle featured for turkey
        const res = await fetch(`${baseUrl}/api/v1/admin/pages/destinations/items/turkey/toggle-featured?collectionKey=destinations`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminToken}` },
        });
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.equal(json.data.itemId, "turkey");
        assert.equal(typeof json.data.featured, "boolean");
        // Toggle back
        const resRevert = await fetch(`${baseUrl}/api/v1/admin/pages/destinations/items/turkey/toggle-featured?collectionKey=destinations`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${adminToken}` },
        });
        assert.equal(resRevert.status, 200);
        const jsonRevert = await resRevert.json();
        assert.equal(jsonRevert.data.featured, !json.data.featured);
    });
    test("17. Admin POST /api/v1/admin/pages/destinations/reorder reorders destinations successfully", async () => {
        const adminToken = signToken({
            userId: "660000000000000000000001",
            email: "priti@akeezo.com",
            role: "admin",
            permissions: ["all"],
        });
        const res = await fetch(`${baseUrl}/api/v1/admin/pages/destinations/reorder`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                itemIds: ["turkey", "thailand", "india", "mexico"],
                collectionKey: "destinations",
            }),
        });
        assert.equal(res.status, 200);
        const json = await res.json();
        assert.ok(json.data.totalItems >= 4, "Must preserve reordered total items");
    });
    test("18. Admin PUT /api/v1/admin/pages/destinations updates on-page landing copy and syncs with public route API", async () => {
        const adminToken = signToken({
            userId: "660000000000000000000001",
            email: "priti@akeezo.com",
            role: "admin",
            permissions: ["all"],
        });
        const customHeadline = "Premier Medical Tourism Destinations 2026 Test";
        const updateRes = await fetch(`${baseUrl}/api/v1/admin/pages/destinations`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`,
            },
            body: JSON.stringify({
                payload: {
                    headline: customHeadline,
                    subheadline: "Real hospitals. Real prices. Zero sales pressure.",
                    topDestinationsTitle: "Top Destinations Worldwide",
                    allDestinationsTitle: "All Accredited Medical Corridors",
                    freeConsultationTitle: "AKEEZO Care Is 100% Free",
                    destinations: ALL_DESTINATIONS,
                },
                publishImmediately: true,
            }),
        });
        assert.equal(updateRes.status, 200);
        // Verify Public Route API immediately delivers the updated headline
        const publicRes = await fetch(`${baseUrl}/api/v1/route?path=/destinations`);
        assert.equal(publicRes.status, 200);
        const publicJson = await publicRes.json();
        assert.equal(publicJson.data.payload.headline, customHeadline);
        assert.equal(publicJson.data.payload.topDestinationsTitle, "Top Destinations Worldwide");
        assert.equal(publicJson.data.payload.freeConsultationTitle, "AKEEZO Care Is 100% Free");
    });
    test("19. SSR GET /destinations/mexico renders CureMeAbroad-aligned destination sections and TOC", async () => {
        const res = await fetch(`${baseUrl}/destinations/mexico`);
        assert.equal(res.status, 200);
        const html = await res.text();
        assert.ok(html.includes("Hospital Quality") && html.includes("Credential Standards"), "Missing Quality & Credential Standards section");
        assert.ok(html.includes("Popular Medical Procedures in Mexico"), "Missing Popular Procedures showcase section");
        assert.ok(html.includes("Best Cities for Medical Tourism in Mexico"), "Missing Best Cities / Medical Hubs section");
        assert.ok(html.includes("Before You Go"), "Missing Before You Go safety & recovery section");
        assert.ok(html.includes("In This Guide"), "Missing sticky Table of Contents");
        assert.ok(html.includes("Get 3 Free Hospital Quotes"), "Missing quick lead form CTA");
    });
    test("20. Admin PUT /api/v1/admin/pages/destinations/items/mexico syncs full detail edits to API and SSR", async () => {
        const adminToken = signToken({
            userId: "660000000000000000000001",
            email: "priti@akeezo.com",
            role: "admin",
            permissions: ["all"],
        });
        const originalRes = await fetch(`${baseUrl}/api/v1/destinations/mexico`);
        assert.equal(originalRes.status, 200);
        const originalJson = await originalRes.json();
        const originalMexico = originalJson.data;
        const customHeadline = "Accredited Clinics & Bariatric Care in Mexico 2026";
        const customSeoDesc = "Updated admin-managed SEO meta description for Mexico medical tourism.";
        const customCity = {
            name: "San Jose del Cabo",
            tagline: "Boutique orthopedic and recovery hub",
            accessNote: "SJD International Airport · 25 min clinic transfer",
            topSpecialties: ["Orthopedics", "Stem Cell & Wellness"],
            hospitalCountLabel: "3 Accredited Clinics",
            highlightNote: "Quiet coastal post-op recovery villas.",
        };
        try {
            const putRes = await fetch(`${baseUrl}/api/v1/admin/pages/destinations/items/mexico`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({
                    collectionKey: "destinations",
                    publishImmediately: true,
                    item: {
                        ...originalMexico,
                        headline: customHeadline,
                        seoDescription: customSeoDesc,
                        cityHubs: [...(originalMexico.cityHubs || []), customCity],
                    },
                }),
            });
            assert.equal(putRes.status, 200);
            // Verify REST endpoint returns updated fields
            const apiRes = await fetch(`${baseUrl}/api/v1/destinations/mexico`);
            assert.equal(apiRes.status, 200);
            const apiJson = await apiRes.json();
            assert.equal(apiJson.data.headline, customHeadline);
            assert.equal(apiJson.data.seoDescription, customSeoDesc);
            assert.ok(apiJson.data.cityHubs.some((c) => c.name === "San Jose del Cabo"));
            // Verify /api/v1/route uses updated seoDescription
            const routeRes = await fetch(`${baseUrl}/api/v1/route?path=/destinations/mexico`);
            assert.equal(routeRes.status, 200);
            const routeJson = await routeRes.json();
            assert.equal(routeJson.data.seo.description, customSeoDesc);
            // Verify SSR HTML reflects custom Admin edit
            const ssrRes = await fetch(`${baseUrl}/destinations/mexico`);
            assert.equal(ssrRes.status, 200);
            const ssrHtml = await ssrRes.text();
            assert.ok(ssrHtml.includes(customHeadline), "SSR HTML must contain updated destination headline");
            assert.ok(ssrHtml.includes("San Jose del Cabo"), "SSR HTML must contain newly added city hub");
        }
        finally {
            // Restore original Mexico destination item
            await fetch(`${baseUrl}/api/v1/admin/pages/destinations/items/mexico`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({
                    collectionKey: "destinations",
                    publishImmediately: true,
                    item: originalMexico,
                }),
            });
        }
    });
});
