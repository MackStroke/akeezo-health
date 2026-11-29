/**
 * Akeezo Mathematical Brand Color System & WCAG AA Theme Generator
 *
 * Generates standardized 50–950 tint/shade scales, 10%–70% gray-mixed muted tones,
 * supporting cool neutrals, WCAG AA normal-text contrast compliance, and full
 * harmonized light/dark UI theme tokens from any Primary 01 + Primary 02 pair.
 */
export const AKEEZO_BRAND_PRIMARY = "#00C7BE";
export const AKEEZO_BRAND_SECONDARY = "#FF6D1B";
export const AKEEZO_NEUTRALS = {
    primaryInk: "#131F24",
    slate: "#53656B",
    mutedGray: "#829296",
    border: "#DFE8E8",
    softSurface: "#F6FAFA",
    pureWhite: "#FFFFFF",
};
export const COLOR_DISTRIBUTION_WEIGHTS = {
    surfaces: 55,
    primary: 25,
    secondary: 10,
    darkInk: 10,
};
export const SCALE_LEVELS = [
    "50",
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
    "950",
];
export const MUTED_LEVELS = ["10", "20", "30", "40", "50", "60", "70"];
const WHITE_RGB = [255, 255, 255];
const BLACK_RGB = [0, 0, 0];
const GRAY_RGB = [128, 128, 128];
const SCALE_MIX_CONFIG = [
    { level: "50", target: "white", weight: 0.94 },
    { level: "100", target: "white", weight: 0.88 },
    { level: "200", target: "white", weight: 0.75 },
    { level: "300", target: "white", weight: 0.58 },
    { level: "400", target: "white", weight: 0.32 },
    { level: "500", target: "base", weight: 0 },
    { level: "600", target: "black", weight: 0.12 },
    { level: "700", target: "black", weight: 0.26 },
    { level: "800", target: "black", weight: 0.42 },
    { level: "900", target: "black", weight: 0.6 },
    { level: "950", target: "black", weight: 0.74 },
];
const MUTED_WEIGHTS = [
    { level: "10", weight: 0.1 },
    { level: "20", weight: 0.2 },
    { level: "30", weight: 0.3 },
    { level: "40", weight: 0.4 },
    { level: "50", weight: 0.5 },
    { level: "60", weight: 0.6 },
    { level: "70", weight: 0.7 },
];
/** Round half to even (Python round semantics) to match Akeezo color specification. */
function bankersRound(val) {
    const floor = Math.floor(val);
    const frac = val - floor;
    if (Math.abs(frac - 0.5) < 1e-9) {
        return floor % 2 === 0 ? floor : floor + 1;
    }
    return Math.round(val);
}
export function parseHexColor(hex, fallback = AKEEZO_BRAND_PRIMARY) {
    const raw = (hex || fallback).trim().replace(/^#/, "");
    const normalized = raw.length === 3
        ? raw
            .split("")
            .map((c) => c + c)
            .join("")
        : raw.length >= 6
            ? raw.slice(0, 6)
            : fallback.replace(/^#/, "");
    const parsed = Number.parseInt(normalized, 16);
    if (Number.isNaN(parsed)) {
        return parseHexColor(fallback, "#00C7BE");
    }
    return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}
export function formatHexColor(rgb) {
    return ("#" +
        rgb
            .map((ch) => Math.max(0, Math.min(255, bankersRound(ch))).toString(16).padStart(2, "0").toUpperCase())
            .join(""));
}
export function mixRgb(base, target, weight) {
    const r = base[0] * (1 - weight) + target[0] * weight;
    const g = base[1] * (1 - weight) + target[1] * weight;
    const b = base[2] * (1 - weight) + target[2] * weight;
    return formatHexColor([r, g, b]);
}
export function mixHexColors(baseHex, targetHex, weight) {
    return mixRgb(parseHexColor(baseHex), parseHexColor(targetHex), weight);
}
/** Generate 11-step 50–950 tint & shade scale by mixing base color with white or black. */
export function generateColorScale(baseHex) {
    const baseRgb = parseHexColor(baseHex);
    const scale = {};
    for (const step of SCALE_MIX_CONFIG) {
        if (step.target === "base") {
            scale[step.level] = formatHexColor(baseRgb);
        }
        else if (step.target === "white") {
            scale[step.level] = mixRgb(baseRgb, WHITE_RGB, step.weight);
        }
        else {
            scale[step.level] = mixRgb(baseRgb, BLACK_RGB, step.weight);
        }
    }
    return scale;
}
/** Generate 7 desaturated/muted tones (10%–70% neutral gray #808080 mix). */
export function generateMutedTones(baseHex) {
    const baseRgb = parseHexColor(baseHex);
    const muted = {};
    for (const step of MUTED_WEIGHTS) {
        muted[step.level] = mixRgb(baseRgb, GRAY_RGB, step.weight);
    }
    return muted;
}
export function getRelativeLuminance(hex) {
    const [r, g, b] = parseHexColor(hex).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function getWcagContrastRatio(fgHex, bgHex) {
    const l1 = getRelativeLuminance(fgHex);
    const l2 = getRelativeLuminance(bgHex);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
export function pickAccessibleInkOnColor(bgHex, lightHex = AKEEZO_NEUTRALS.pureWhite, darkHex = AKEEZO_NEUTRALS.primaryInk) {
    return getWcagContrastRatio(lightHex, bgHex) >= 4.5 ? lightHex : darkHex;
}
/**
 * Selects the brightest shade at 700+ (preferring 800 when 700 fails 4.5:1 on white)
 * so white button labels always meet WCAG AA (>= 4.5:1) contrast, matching Akeezo's
 * rule: Teal 800 (#00736E) or Orange 700 (#BD5114) or darker.
 */
export function findAccessibleDarkShade(scale, minContrast = 4.5, preferDarkerStartingLevel = "700") {
    const candidates = preferDarkerStartingLevel === "800"
        ? ["800", "900", "950"]
        : ["700", "800", "900", "950"];
    for (let i = 0; i < candidates.length; i++) {
        const level = candidates[i];
        const hex = scale[level];
        if (getWcagContrastRatio("#FFFFFF", hex) >= minContrast) {
            const hoverLevel = candidates[Math.min(i + 1, candidates.length - 1)];
            return { level, hex, hoverLevel, hoverHex: scale[hoverLevel] };
        }
    }
    return { level: "950", hex: scale["950"], hoverLevel: "950", hoverHex: scale["950"] };
}
/**
 * Computes complete, harmonized Website + Admin design tokens from a pair of primary/secondary
 * brand colors following the Akeezo design logic & WCAG AA accessibility rules.
 */
export function deriveHarmonizedThemeTokens(options) {
    const primaryColor = formatHexColor(parseHexColor(options.primaryColor, AKEEZO_BRAND_PRIMARY));
    const secondaryColor = formatHexColor(parseHexColor(options.secondaryColor, AKEEZO_BRAND_SECONDARY));
    const accentColor = options.accentColor
        ? formatHexColor(parseHexColor(options.accentColor, secondaryColor))
        : secondaryColor;
    const mode = options.mode === "dark" ? "dark" : "light";
    const primaryScale = generateColorScale(primaryColor);
    const secondaryScale = generateColorScale(secondaryColor);
    const primaryMuted = generateMutedTones(primaryColor);
    const secondaryMuted = generateMutedTones(secondaryColor);
    const accessiblePrimaryAction = findAccessibleDarkShade(primaryScale, 4.5, "700");
    const accessibleSecondaryAction = findAccessibleDarkShade(secondaryScale, 4.5, "700");
    const isDark = mode === "dark";
    const websiteTheme = {
        primaryColor: primaryScale["500"],
        secondaryColor: secondaryScale["500"],
        accentColor,
        actionColor: isDark ? primaryScale["600"] : accessiblePrimaryAction.hex,
        actionHoverColor: isDark ? primaryScale["700"] : accessiblePrimaryAction.hoverHex,
        actionAccentColor: isDark ? secondaryScale["600"] : accessibleSecondaryAction.hex,
        socialIconColor: isDark ? primaryScale["400"] : accessiblePrimaryAction.hex,
        confidentBannerBgColor: isDark ? primaryScale["800"] : accessiblePrimaryAction.hex,
        confidentBannerTextColor: AKEEZO_NEUTRALS.pureWhite,
        navActiveColor: isDark ? primaryScale["400"] : accessiblePrimaryAction.hex,
        floatingButtonBgColor: isDark ? primaryScale["700"] : accessiblePrimaryAction.hex,
        floatingButtonTextColor: AKEEZO_NEUTRALS.pureWhite,
        backgroundColor: isDark ? AKEEZO_NEUTRALS.primaryInk : AKEEZO_NEUTRALS.softSurface,
        surfaceColor: isDark ? primaryScale["950"] : AKEEZO_NEUTRALS.pureWhite,
        surfaceMutedColor: isDark ? "#1C2D33" : AKEEZO_NEUTRALS.softSurface,
        surfaceTealColor: isDark ? primaryScale["900"] : primaryScale["50"],
        surfaceOrangeColor: isDark ? secondaryScale["950"] : secondaryScale["50"],
        cardColor: isDark ? "#18272D" : AKEEZO_NEUTRALS.pureWhite,
        textColor: isDark ? "#E6F0F2" : AKEEZO_NEUTRALS.slate,
        textMutedColor: isDark ? AKEEZO_NEUTRALS.mutedGray : AKEEZO_NEUTRALS.mutedGray,
        headingColor: isDark ? AKEEZO_NEUTRALS.pureWhite : AKEEZO_NEUTRALS.primaryInk,
        borderColor: isDark ? "#253940" : AKEEZO_NEUTRALS.border,
        borderTealColor: isDark ? primaryScale["700"] : primaryScale["200"],
        borderOrangeColor: isDark ? secondaryScale["800"] : secondaryScale["200"],
        emergencyColor: "#D92D20",
        mode,
    };
    const adminTheme = {
        primaryColor: accessiblePrimaryAction.hex,
        accentColor: primaryScale["500"],
        secondaryColor: secondaryScale["500"],
        sidebarBackground: isDark ? "#0B1316" : AKEEZO_NEUTRALS.primaryInk,
        sidebarText: AKEEZO_NEUTRALS.softSurface,
        sidebarActiveBackground: primaryScale["950"],
        headerBackground: isDark ? AKEEZO_NEUTRALS.primaryInk : AKEEZO_NEUTRALS.pureWhite,
        headerText: isDark ? AKEEZO_NEUTRALS.pureWhite : AKEEZO_NEUTRALS.primaryInk,
        contentBackground: isDark ? "#131F24" : AKEEZO_NEUTRALS.softSurface,
        cardBackground: isDark ? "#1A2A30" : AKEEZO_NEUTRALS.pureWhite,
        textColor: isDark ? AKEEZO_NEUTRALS.softSurface : AKEEZO_NEUTRALS.primaryInk,
        textMutedColor: isDark ? AKEEZO_NEUTRALS.mutedGray : AKEEZO_NEUTRALS.slate,
        borderColor: isDark ? "#263A42" : AKEEZO_NEUTRALS.border,
        mode,
    };
    return {
        primaryScale,
        secondaryScale,
        primaryMuted,
        secondaryMuted,
        accessiblePrimaryAction,
        accessibleSecondaryAction,
        websiteTheme,
        adminTheme,
    };
}
/** Generate CSS variables covering the full 50–950 scales, muted tones, and neutrals. */
export function generatePaletteScaleCssVars(primaryColor, secondaryColor) {
    const pScale = generateColorScale(primaryColor || AKEEZO_BRAND_PRIMARY);
    const sScale = generateColorScale(secondaryColor || AKEEZO_BRAND_SECONDARY);
    const pMuted = generateMutedTones(primaryColor || AKEEZO_BRAND_PRIMARY);
    const sMuted = generateMutedTones(secondaryColor || AKEEZO_BRAND_SECONDARY);
    const vars = {};
    for (const level of SCALE_LEVELS) {
        vars[`--akeezo-teal-${level}`] = pScale[level];
        vars[`--akeezo-orange-${level}`] = sScale[level];
    }
    for (const level of MUTED_LEVELS) {
        vars[`--akeezo-teal-muted-${level}`] = pMuted[level];
        vars[`--akeezo-orange-muted-${level}`] = sMuted[level];
    }
    vars["--akeezo-ink"] = AKEEZO_NEUTRALS.primaryInk;
    vars["--akeezo-slate"] = AKEEZO_NEUTRALS.slate;
    vars["--akeezo-muted-gray"] = AKEEZO_NEUTRALS.mutedGray;
    vars["--akeezo-border"] = AKEEZO_NEUTRALS.border;
    vars["--akeezo-surface-soft"] = AKEEZO_NEUTRALS.softSurface;
    vars["--akeezo-white"] = AKEEZO_NEUTRALS.pureWhite;
    return vars;
}
export function generateCopyablePaletteCss(primaryColor = AKEEZO_BRAND_PRIMARY, secondaryColor = AKEEZO_BRAND_SECONDARY) {
    const harmonized = deriveHarmonizedThemeTokens({ primaryColor, secondaryColor, mode: "light" });
    const scaleVars = generatePaletteScaleCssVars(primaryColor, secondaryColor);
    const semanticLines = [
        `  --brand-teal: ${harmonized.websiteTheme.primaryColor};`,
        `  --brand-orange: ${harmonized.websiteTheme.secondaryColor};`,
        `  --action: ${harmonized.websiteTheme.actionColor}; /* WCAG AA white-text button (${harmonized.accessiblePrimaryAction.level}) */`,
        `  --action-hover: ${harmonized.websiteTheme.actionHoverColor};`,
        `  --action-accent: ${harmonized.websiteTheme.actionAccentColor}; /* WCAG AA orange accent (${harmonized.accessibleSecondaryAction.level}) */`,
        `  --surface: ${harmonized.websiteTheme.surfaceColor};`,
        `  --surface-muted: ${harmonized.websiteTheme.surfaceMutedColor};`,
        `  --surface-teal: ${harmonized.websiteTheme.surfaceTealColor};`,
        `  --surface-orange: ${harmonized.websiteTheme.surfaceOrangeColor};`,
        `  --border: ${harmonized.websiteTheme.borderColor};`,
        `  --border-teal: ${harmonized.websiteTheme.borderTealColor};`,
        `  --border-orange: ${harmonized.websiteTheme.borderOrangeColor};`,
        `  --ink: ${harmonized.websiteTheme.textColor};`,
        `  --ink-muted: ${harmonized.websiteTheme.textMutedColor};`,
        `  --navy: ${harmonized.websiteTheme.headingColor};`,
    ];
    const scaleLines = Object.entries(scaleVars).map(([k, v]) => `  ${k}: ${v};`);
    return `:root {\n  /* Supporting Neutrals & Semantic Tokens */\n${semanticLines.join("\n")}\n\n  /* 50–950 Tint & Shade Scales + 10%–70% Muted Tones */\n${scaleLines.join("\n")}\n}`;
}
