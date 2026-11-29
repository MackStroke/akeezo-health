/**
 * Akeezo Mathematical Brand Color System & WCAG AA Theme Generator
 *
 * Generates standardized 50–950 tint/shade scales, 10%–70% gray-mixed muted tones,
 * supporting cool neutrals, WCAG AA normal-text contrast compliance, and full
 * harmonized light/dark UI theme tokens from any Primary 01 + Primary 02 pair.
 */
export declare const AKEEZO_BRAND_PRIMARY = "#00C7BE";
export declare const AKEEZO_BRAND_SECONDARY = "#FF6D1B";
export declare const AKEEZO_NEUTRALS: {
    readonly primaryInk: "#131F24";
    readonly slate: "#53656B";
    readonly mutedGray: "#829296";
    readonly border: "#DFE8E8";
    readonly softSurface: "#F6FAFA";
    readonly pureWhite: "#FFFFFF";
};
export declare const COLOR_DISTRIBUTION_WEIGHTS: {
    readonly surfaces: 55;
    readonly primary: 25;
    readonly secondary: 10;
    readonly darkInk: 10;
};
export declare const SCALE_LEVELS: readonly ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
export type ScaleLevel = (typeof SCALE_LEVELS)[number];
export declare const MUTED_LEVELS: readonly ["10", "20", "30", "40", "50", "60", "70"];
export type MutedLevel = (typeof MUTED_LEVELS)[number];
export type ColorScale = Record<ScaleLevel, string>;
export type MutedToneScale = Record<MutedLevel, string>;
export declare function parseHexColor(hex?: string, fallback?: string): [number, number, number];
export declare function formatHexColor(rgb: [number, number, number]): string;
export declare function mixRgb(base: [number, number, number], target: [number, number, number], weight: number): string;
export declare function mixHexColors(baseHex: string, targetHex: string, weight: number): string;
/** Generate 11-step 50–950 tint & shade scale by mixing base color with white or black. */
export declare function generateColorScale(baseHex: string): ColorScale;
/** Generate 7 desaturated/muted tones (10%–70% neutral gray #808080 mix). */
export declare function generateMutedTones(baseHex: string): MutedToneScale;
export declare function getRelativeLuminance(hex: string): number;
export declare function getWcagContrastRatio(fgHex: string, bgHex: string): number;
export declare function pickAccessibleInkOnColor(bgHex: string, lightHex?: "#FFFFFF", darkHex?: "#131F24"): string;
/**
 * Selects the brightest shade at 700+ (preferring 800 when 700 fails 4.5:1 on white)
 * so white button labels always meet WCAG AA (>= 4.5:1) contrast, matching Akeezo's
 * rule: Teal 800 (#00736E) or Orange 700 (#BD5114) or darker.
 */
export declare function findAccessibleDarkShade(scale: ColorScale, minContrast?: number, preferDarkerStartingLevel?: "700" | "800"): {
    level: ScaleLevel;
    hex: string;
    hoverLevel: ScaleLevel;
    hoverHex: string;
};
export interface HarmonizedPaletteTokens {
    primaryScale: ColorScale;
    secondaryScale: ColorScale;
    primaryMuted: MutedToneScale;
    secondaryMuted: MutedToneScale;
    accessiblePrimaryAction: {
        level: ScaleLevel;
        hex: string;
        hoverLevel: ScaleLevel;
        hoverHex: string;
    };
    accessibleSecondaryAction: {
        level: ScaleLevel;
        hex: string;
        hoverLevel: ScaleLevel;
        hoverHex: string;
    };
    websiteTheme: {
        primaryColor: string;
        secondaryColor: string;
        accentColor: string;
        actionColor: string;
        actionHoverColor: string;
        actionAccentColor: string;
        socialIconColor: string;
        confidentBannerBgColor: string;
        confidentBannerTextColor: string;
        navActiveColor: string;
        floatingButtonBgColor: string;
        floatingButtonTextColor: string;
        backgroundColor: string;
        surfaceColor: string;
        surfaceMutedColor: string;
        surfaceTealColor: string;
        surfaceOrangeColor: string;
        cardColor: string;
        textColor: string;
        textMutedColor: string;
        headingColor: string;
        borderColor: string;
        borderTealColor: string;
        borderOrangeColor: string;
        emergencyColor: string;
        mode: "light" | "dark" | "auto";
    };
    adminTheme: {
        primaryColor: string;
        accentColor: string;
        secondaryColor: string;
        sidebarBackground: string;
        sidebarText: string;
        sidebarActiveBackground: string;
        headerBackground: string;
        headerText: string;
        contentBackground: string;
        cardBackground: string;
        textColor: string;
        textMutedColor: string;
        borderColor: string;
        mode: "light" | "dark" | "auto";
    };
}
/**
 * Computes complete, harmonized Website + Admin design tokens from a pair of primary/secondary
 * brand colors following the Akeezo design logic & WCAG AA accessibility rules.
 */
export declare function deriveHarmonizedThemeTokens(options: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    mode?: "light" | "dark" | "auto";
}): HarmonizedPaletteTokens;
/** Generate CSS variables covering the full 50–950 scales, muted tones, and neutrals. */
export declare function generatePaletteScaleCssVars(primaryColor?: string, secondaryColor?: string): Record<string, string>;
export declare function generateCopyablePaletteCss(primaryColor?: string, secondaryColor?: string): string;
//# sourceMappingURL=colorSystem.d.ts.map