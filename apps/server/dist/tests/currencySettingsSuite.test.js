import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import React from "react";
import { renderToString } from "react-dom/server";
import { DEFAULT_CURRENCY_SETTINGS, DEFAULT_CURRENCY_RATES, formatCurrencyAmount, convertAndFormatPriceRange } from "@akeezo/contracts";
import { App } from "@akeezo/web/src/App.js";
import { TreatmentsTemplate } from "@akeezo/web/src/templates/TreatmentsTemplate.js";
import { HospitalDetailTemplate } from "@akeezo/web/src/templates/HospitalDetailTemplate.js";
import { DestinationDetailTemplate } from "@akeezo/web/src/templates/DestinationDetailTemplate.js";
import { SiteFooter } from "@akeezo/web/src/components/SiteFooter.js";
import { getDefaultRouteData } from "@akeezo/web/src/defaultData.js";
import { app } from "../main.js";
import { SiteSettings, UserModel } from "../db/models/index.js";
import { hashPassword, signToken } from "../utils/auth.js";
describe("Website Currency Formatting & Location Localization Suite", () => {
    let serverInstance;
    let baseUrl = "";
    let adminToken = "";
    let originalCurrencySettings = null;
    before(async () => {
        if (mongoose.connection.readyState !== 1) {
            await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/akeezo_local");
        }
        const existingSettings = await SiteSettings.findOne({ environment: "development" }).lean();
        if (existingSettings?.currencySettings) {
            originalCurrencySettings = existingSettings.currencySettings;
        }
        let adminUser = await UserModel.findOne({ email: "priti@akeezo.com" });
        if (!adminUser) {
            adminUser = await UserModel.create({
                name: "Priti",
                email: "priti@akeezo.com",
                phone: "+91 82876 39443",
                role: "admin",
                passwordHash: hashPassword("Akeezo@2026!"),
                status: "active",
                phoneVerified: true
            });
        }
        adminToken = signToken({ userId: adminUser._id.toString(), role: "admin" });
        await new Promise((resolve) => {
            serverInstance = app.listen(0, "127.0.0.1", () => {
                const port = serverInstance.address().port;
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });
    after(async () => {
        await SiteSettings.findOneAndUpdate({ environment: "development" }, {
            $set: {
                currencySettings: originalCurrencySettings || DEFAULT_CURRENCY_SETTINGS
            }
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
    it("1. Contract formatCurrencyAmount renders all 5 currency formats accurately", () => {
        assert.equal(formatCurrencyAmount(4500, "USD", "$", "symbol_first", 1), "$4,500");
        assert.equal(formatCurrencyAmount(4500, "USD", "$", "symbol_first_space", 1), "$ 4,500");
        assert.equal(formatCurrencyAmount(4500, "EUR", "€", "symbol_last", 1), "4,500 €");
        assert.equal(formatCurrencyAmount(4500, "USD", "$", "code_suffix", 1), "4,500 USD");
        assert.equal(formatCurrencyAmount(4500, "USD", "$", "symbol_and_code", 1), "$4,500 USD");
        // Exchange rate conversion (100 USD * 83.5 = 8,350 INR)
        assert.equal(formatCurrencyAmount(100, "INR", "₹", "symbol_first", 83.5), "₹8,350");
    });
    it("2. Contract convertAndFormatPriceRange parses ranges, single values, and preserves non-numeric copy", () => {
        const inrRange = convertAndFormatPriceRange("$1,000 - $2,000", "INR", "₹", 83.5, "symbol_and_code");
        assert.equal(inrRange, "₹83,500 INR – ₹1,67,000 INR");
        const eurSingle = convertAndFormatPriceRange("$1,000", "EUR", "€", 0.92, "symbol_last");
        assert.equal(eurSingle, "920 €");
        assert.equal(convertAndFormatPriceRange("100% Free via AKEEZO", "INR", "₹", 83.5, "symbol_first"), "100% Free via AKEEZO");
    });
    it("3. Geo API /api/v1/geo maps visitor country headers to local currency code and symbol", async () => {
        const aeRes = await fetch(`${baseUrl}/api/v1/geo`, {
            headers: { "x-vercel-ip-country": "AE" }
        });
        assert.equal(aeRes.status, 200);
        const aeData = await aeRes.json();
        assert.equal(aeData.countryCode, "AE");
        assert.equal(aeData.currencyCode, "AED");
        assert.equal(aeData.currencySymbol, "د.إ");
        const inRes = await fetch(`${baseUrl}/api/v1/geo`, {
            headers: { "cf-ipcountry": "IN" }
        });
        assert.equal(inRes.status, 200);
        const inData = await inRes.json();
        assert.equal(inData.countryCode, "IN");
        assert.equal(inData.currencyCode, "INR");
        assert.equal(inData.currencySymbol, "₹");
        const gbRes = await fetch(`${baseUrl}/api/v1/geo`, {
            headers: { "x-vercel-ip-country": "GB" }
        });
        const gbData = await gbRes.json();
        assert.equal(gbData.currencyCode, "GBP");
        assert.equal(gbData.currencySymbol, "£");
    });
    it("4. Public GET /api/v1/site includes complete currencySettings configuration", async () => {
        const res = await fetch(`${baseUrl}/api/v1/site`);
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.ok(body.data.currencySettings, "currencySettings must exist in siteSettings");
        assert.ok(body.data.currencySettings.defaultCurrency, "Must define defaultCurrency");
        assert.ok(body.data.currencySettings.rates?.INR > 0, "Must include INR rate");
        assert.ok(Array.isArray(body.data.currencySettings.supportedCurrencies), "Must include supportedCurrencies array");
    });
    it("5. Admin PUT /api/v1/admin/settings/currency updates currency format & rates across public endpoints", async () => {
        const updateRes = await fetch(`${baseUrl}/api/v1/admin/settings/currency`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                currencySettings: {
                    defaultCurrency: "INR",
                    defaultCurrencySymbol: "₹",
                    defaultFormat: "symbol_and_code",
                    autoDetectLocationCurrency: false,
                    rates: {
                        ...DEFAULT_CURRENCY_RATES,
                        INR: 85.0
                    }
                }
            })
        });
        assert.equal(updateRes.status, 200);
        const updateBody = await updateRes.json();
        assert.equal(updateBody.data.currencySettings.defaultCurrency, "INR");
        assert.equal(updateBody.data.currencySettings.defaultFormat, "symbol_and_code");
        assert.equal(updateBody.data.currencySettings.autoDetectLocationCurrency, false);
        assert.equal(updateBody.data.currencySettings.rates.INR, 85.0);
        // Verify public site endpoint reflects new currency configuration
        const publicSiteRes = await fetch(`${baseUrl}/api/v1/site`);
        assert.equal(publicSiteRes.status, 200);
        const publicSiteBody = await publicSiteRes.json();
        assert.equal(publicSiteBody.data.currencySettings.defaultCurrency, "INR");
        assert.equal(publicSiteBody.data.currencySettings.defaultFormat, "symbol_and_code");
        assert.equal(publicSiteBody.data.currencySettings.autoDetectLocationCurrency, false);
        assert.equal(publicSiteBody.data.currencySettings.rates.INR, 85.0);
        // Verify route payload also delivers synchronized currencySettings
        const routeRes = await fetch(`${baseUrl}/api/v1/route?path=/`);
        assert.equal(routeRes.status, 200);
        const routeBody = await routeRes.json();
        assert.equal(routeBody.data.siteSettings.currencySettings.defaultCurrency, "INR");
    });
    it("6. SSR Templates format prices in Admin-configured currency and format without errors", () => {
        const customCurrencySettings = {
            ...DEFAULT_CURRENCY_SETTINGS,
            defaultCurrency: "INR",
            defaultCurrencySymbol: "₹",
            defaultFormat: "symbol_and_code",
            autoDetectLocationCurrency: false,
            rates: {
                ...DEFAULT_CURRENCY_RATES,
                INR: 80
            }
        };
        // 6a. Treatments Detail
        const treatmentRoute = getDefaultRouteData("/treatments/cardiac-surgery");
        treatmentRoute.siteSettings.currencySettings = customCurrencySettings;
        const treatmentHtml = renderToString(React.createElement(TreatmentsTemplate, { data: treatmentRoute }));
        assert.ok(treatmentHtml.includes("₹"), "TreatmentsTemplate must render ₹ symbol from siteSettings");
        assert.ok(treatmentHtml.includes("INR"), "TreatmentsTemplate must render INR currency code");
        // 6b. Hospital Detail Surgeries Table
        const hospitalRoute = getDefaultRouteData("/hospitals/yanhee-international-hospital");
        hospitalRoute.siteSettings.currencySettings = customCurrencySettings;
        const hospitalHtml = renderToString(React.createElement(HospitalDetailTemplate, { data: hospitalRoute }));
        assert.ok(hospitalHtml.includes("₹"), "HospitalDetailTemplate must render converted prices in ₹");
        assert.ok(hospitalHtml.includes("INR"), "HospitalDetailTemplate must show INR in cost table headers");
        // 6c. Destination Detail Cost Comparison Table
        const destRoute = getDefaultRouteData("/destinations/india");
        destRoute.siteSettings.currencySettings = customCurrencySettings;
        const destHtml = renderToString(React.createElement(DestinationDetailTemplate, { data: destRoute }));
        assert.ok(destHtml.includes("₹"), "DestinationDetailTemplate must render converted prices in ₹");
        assert.ok(destHtml.includes("INR"), "DestinationDetailTemplate must show INR in cost table headers");
        // 6d. SiteFooter Treatment Cards
        const footerHtml = renderToString(React.createElement(SiteFooter, { siteSettings: treatmentRoute.siteSettings }));
        assert.ok(footerHtml.includes("INR"), "SiteFooter must render active INR currency badge");
        // 6e. Full App SSR Wrapper with CurrencyProvider
        const fullAppHtml = renderToString(React.createElement(App, { data: treatmentRoute }));
        assert.ok(fullAppHtml.includes("₹") && fullAppHtml.includes("INR"), "Full App with CurrencyProvider must render configured currency");
    });
});
