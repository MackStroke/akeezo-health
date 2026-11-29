import React, { useMemo, useState } from "react";
import {
  AKEEZO_NEUTRALS,
  COLOR_DISTRIBUTION_WEIGHTS,
  MUTED_LEVELS,
  SCALE_LEVELS,
  deriveHarmonizedThemeTokens,
  generateColorScale,
  generateCopyablePaletteCss,
  generateMutedTones,
  getWcagContrastRatio,
  type WebsiteTheme,
} from "@akeezo/contracts";
import { Check, Copy, ShieldCheck, Sparkles, Wand2 } from "lucide-react";

interface AkeezoPaletteSystemPanelProps {
  websiteTheme: WebsiteTheme;
  onApplyHarmonized: () => void;
}

export const AkeezoPaletteSystemPanel: React.FC<AkeezoPaletteSystemPanelProps> = ({
  websiteTheme,
  onApplyHarmonized,
}) => {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [copiedCss, setCopiedCss] = useState(false);

  const system = useMemo(() => {
    const primaryHex = websiteTheme.primaryColor || "#00C7BE";
    const secondaryHex = websiteTheme.secondaryColor || "#FF6D1B";
    const derived = deriveHarmonizedThemeTokens({
      primaryColor: primaryHex,
      secondaryColor: secondaryHex,
      mode: websiteTheme.mode,
    });
    return {
      primaryHex,
      secondaryHex,
      primaryScale: generateColorScale(primaryHex),
      secondaryScale: generateColorScale(secondaryHex),
      primaryMuted: generateMutedTones(primaryHex),
      secondaryMuted: generateMutedTones(secondaryHex),
      derived,
      cssText: generateCopyablePaletteCss(primaryHex, secondaryHex),
      actionWhiteContrast: getWcagContrastRatio("#FFFFFF", websiteTheme.actionColor || "#00736E"),
      accentWhiteContrast: getWcagContrastRatio("#FFFFFF", websiteTheme.actionAccentColor || "#BD5114"),
    };
  }, [websiteTheme]);

  const handleCopyValue = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedToken(val);
      setTimeout(() => setCopiedToken(null), 1500);
    } catch {}
  };

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(system.cssText);
      setCopiedCss(true);
      setTimeout(() => setCopiedCss(false), 2000);
    } catch {}
  };

  return (
    <div className="space-y-5">
      {/* Header & Algorithmic Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00736E]" />
            <span>Akeezo Mathematical Color Palette (36 Variants + 6 Neutrals)</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Click any swatch to copy its hex value. Generated deterministically from Primary 01 ({system.primaryHex}) and Primary 02 ({system.secondaryHex}).
          </p>
        </div>

        <button
          type="button"
          onClick={onApplyHarmonized}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white rounded-xl shadow-xs transition cursor-pointer"
          style={{ backgroundColor: system.derived.accessiblePrimaryAction.hex }}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Sync Full WCAG AA Theme</span>
        </button>
      </div>

      {/* Accessibility & Contrast Audit Banner */}
      <div className="p-3.5 rounded-xl bg-[#F0FCFB] border border-[#BFF1EF] text-xs space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[#003431] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#00736E]" />
            <span>WCAG AA Accessibility Rule Enforcement</span>
          </span>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span
              className={`px-2 py-0.5 rounded-full ${
                system.actionWhiteContrast >= 4.5
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Teal CTA on White Text: {system.actionWhiteContrast}:1
            </span>
            <span
              className={`px-2 py-0.5 rounded-full ${
                system.accentWhiteContrast >= 4.5
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Orange CTA on White Text: {system.accentWhiteContrast}:1
            </span>
          </div>
        </div>
        <p className="text-[11px] text-[#00504C]">
          Original Primary 01/02 ({system.primaryScale["500"]} / {system.secondaryScale["500"]}) are vibrant: use deep ink ({AKEEZO_NEUTRALS.primaryInk}) on light/500 surfaces, and use shade{" "}
          <strong>Teal {system.derived.accessiblePrimaryAction.level} ({system.derived.accessiblePrimaryAction.hex})</strong> or{" "}
          <strong>Orange {system.derived.accessibleSecondaryAction.level} ({system.derived.accessibleSecondaryAction.hex})</strong> or darker for white button text (&ge; 4.5:1 AA).
        </p>
      </div>

      {/* 1. Tint & Shade Scales (50–950) */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-800">1. Complete 50–950 Tint &amp; Shade Scales</div>
        {[
          {
            title: "Primary 01 Scale (Teal)",
            scale: system.primaryScale,
            aaLevel: system.derived.accessiblePrimaryAction.level,
          },
          {
            title: "Primary 02 Scale (Orange)",
            scale: system.secondaryScale,
            aaLevel: system.derived.accessibleSecondaryAction.level,
          },
        ].map((group) => (
          <div key={group.title} className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-600 flex items-center justify-between">
              <span>{group.title}</span>
              <span className="text-[10px] text-slate-400">White text AA starts at {group.aaLevel}</span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
              {SCALE_LEVELS.map((lvl) => {
                const hex = group.scale[lvl];
                const isBase = lvl === "500";
                const isAaBadge = lvl === group.aaLevel;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleCopyValue(hex)}
                    className={`group text-left rounded-lg border overflow-hidden transition hover:scale-[1.03] cursor-pointer ${
                      isBase ? "ring-2 ring-slate-900 border-slate-900" : "border-slate-200"
                    }`}
                    title={`Click to copy ${hex}`}
                  >
                    <div
                      className="h-9 w-full flex items-end justify-end p-1"
                      style={{ backgroundColor: hex }}
                    >
                      {isAaBadge && (
                        <span className="text-[8px] font-black px-1 rounded bg-white/90 text-slate-900">
                          AA
                        </span>
                      )}
                    </div>
                    <div className="p-1 bg-white">
                      <div className="text-[10px] font-bold text-slate-800 leading-tight">{lvl}</div>
                      <div className="text-[9px] font-mono text-slate-500 leading-tight">
                        {copiedToken === hex ? "Copied!" : hex}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 2. Muted & Desaturated Tones (10%–70% Gray Mix) */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-800">
          2. Muted &amp; Desaturated Tones (Neutral Gray #808080 Mix)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { title: "Muted Primary 01", muted: system.primaryMuted },
            { title: "Muted Primary 02", muted: system.secondaryMuted },
          ].map((mGroup) => (
            <div key={mGroup.title} className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-600">{mGroup.title}</div>
              <div className="grid grid-cols-7 gap-1">
                {MUTED_LEVELS.map((pct) => {
                  const hex = mGroup.muted[pct];
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleCopyValue(hex)}
                      className="rounded-lg border border-slate-200 overflow-hidden text-left hover:scale-[1.03] transition cursor-pointer"
                      title={`Click to copy ${hex}`}
                    >
                      <div className="h-7 w-full" style={{ backgroundColor: hex }} />
                      <div className="p-1 bg-white">
                        <div className="text-[9px] font-bold text-slate-700">{pct}%</div>
                        <div className="text-[8px] font-mono text-slate-500 truncate">
                          {copiedToken === hex ? "Copied" : hex}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Supporting Neutral Palette */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-800">3. Supporting Cool Neutral Palette</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            { label: "Primary Ink", role: "Headings", hex: AKEEZO_NEUTRALS.primaryInk },
            { label: "Slate", role: "Body text", hex: AKEEZO_NEUTRALS.slate },
            { label: "Muted Gray", role: "Secondary labels", hex: AKEEZO_NEUTRALS.mutedGray },
            { label: "Border", role: "Dividers", hex: AKEEZO_NEUTRALS.border },
            { label: "Soft Surface", role: "Page backgrounds", hex: AKEEZO_NEUTRALS.softSurface },
            { label: "Pure White", role: "Cards / canvas", hex: AKEEZO_NEUTRALS.pureWhite },
          ].map((n) => (
            <button
              key={n.label}
              type="button"
              onClick={() => handleCopyValue(n.hex)}
              className="rounded-xl border border-slate-200 overflow-hidden text-left hover:shadow-xs transition cursor-pointer bg-white"
            >
              <div className="h-8 w-full border-b border-slate-100" style={{ backgroundColor: n.hex }} />
              <div className="p-2">
                <div className="text-[11px] font-bold text-slate-800">{n.label}</div>
                <div className="text-[10px] text-slate-500">{n.role}</div>
                <div className="text-[10px] font-mono text-slate-600 mt-0.5">
                  {copiedToken === n.hex ? "Copied!" : n.hex}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Recommended Akeezo UI Combinations & Distribution */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-800">
          4. Recommended UI Combinations &amp; Color Distribution (55% / 25% / 10% / 10%)
        </div>

        {/* Distribution Bar */}
        <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="h-3.5 w-full rounded-full overflow-hidden flex border border-slate-200">
            <div
              style={{
                width: `${COLOR_DISTRIBUTION_WEIGHTS.surfaces}%`,
                backgroundColor: AKEEZO_NEUTRALS.softSurface,
              }}
              title="55% Surfaces"
            />
            <div
              style={{
                width: `${COLOR_DISTRIBUTION_WEIGHTS.primary}%`,
                backgroundColor: system.primaryHex,
              }}
              title="25% Primary (Teal)"
            />
            <div
              style={{
                width: `${COLOR_DISTRIBUTION_WEIGHTS.secondary}%`,
                backgroundColor: system.secondaryHex,
              }}
              title="10% Secondary (Orange)"
            />
            <div
              style={{
                width: `${COLOR_DISTRIBUTION_WEIGHTS.darkInk}%`,
                backgroundColor: AKEEZO_NEUTRALS.primaryInk,
              }}
              title="10% Dark Ink"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between text-[10px] font-bold text-slate-600 gap-2">
            <span>55% Surfaces ({AKEEZO_NEUTRALS.softSurface} / #FFF)</span>
            <span>25% Primary ({system.primaryHex})</span>
            <span>10% Accent ({system.secondaryHex})</span>
            <span>10% Dark Ink ({AKEEZO_NEUTRALS.primaryInk})</span>
          </div>
        </div>

        {/* 3 UI Combinations */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Teal Surface */}
          <div
            className="rounded-xl border p-3.5 space-y-2"
            style={{
              backgroundColor: system.primaryScale["50"],
              borderColor: system.primaryScale["200"],
              color: system.primaryScale["950"],
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">
              Teal Surface
            </div>
            <div className="text-xs font-extrabold">Build something remarkable.</div>
            <p className="text-[10px] opacity-80">Clean, modern and refreshing for product experiences.</p>
            <span
              className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold text-white"
              style={{ backgroundColor: system.derived.accessiblePrimaryAction.hex }}
            >
              Explore features
            </span>
          </div>

          {/* Orange Surface */}
          <div
            className="rounded-xl border p-3.5 space-y-2"
            style={{
              backgroundColor: system.secondaryScale["50"],
              borderColor: system.secondaryScale["200"],
              color: system.secondaryScale["950"],
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">
              Orange Surface
            </div>
            <div className="text-xs font-extrabold">Make your next move.</div>
            <p className="text-[10px] opacity-80">Warm, energetic and ideal for conversion-focused sections.</p>
            <span
              className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold text-white"
              style={{ backgroundColor: system.derived.accessibleSecondaryAction.hex }}
            >
              Get started
            </span>
          </div>

          {/* Dark Premium */}
          <div
            className="rounded-xl border p-3.5 space-y-2 text-white"
            style={{
              backgroundColor: AKEEZO_NEUTRALS.primaryInk,
              borderColor: system.primaryScale["800"],
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/70">
              Dark Premium
            </div>
            <div className="text-xs font-extrabold">Two colors. One identity.</div>
            <div className="flex items-center gap-1.5 pt-2">
              <span
                className="px-2 py-0.5 rounded text-[10px] font-bold text-[#131F24]"
                style={{ backgroundColor: system.primaryHex }}
              >
                Primary
              </span>
              <span
                className="px-2 py-0.5 rounded text-[10px] font-bold text-[#131F24]"
                style={{ backgroundColor: system.secondaryHex }}
              >
                Secondary
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Copy CSS Palette */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-slate-800">
            5. CSS Custom Properties (Ready for Design-System Implementation)
          </div>
          <button
            type="button"
            onClick={handleCopyCss}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 cursor-pointer"
          >
            {copiedCss ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCss ? "Copied CSS Palette" : "Copy CSS Palette"}</span>
          </button>
        </div>
        <pre className="p-3 rounded-xl bg-[#131F24] text-[#BFF1EF] text-[10px] font-mono overflow-x-auto max-h-56 leading-relaxed border border-[#00504C]">
          {system.cssText}
        </pre>
      </div>
    </div>
  );
};
