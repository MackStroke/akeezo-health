import React, { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react";
import {
  type CurrencySettings,
  type CurrencyFormat,
  type CurrencyOption,
  DEFAULT_CURRENCY_SETTINGS,
  DEFAULT_CURRENCY_RATES,
  DEFAULT_SUPPORTED_CURRENCIES,
  formatCurrencyAmount,
  convertAndFormatPriceRange
} from "@akeezo/contracts";
import {
  getCookie,
  setCookie,
  detectUserLocationAndLanguage,
  COUNTRY_LANGUAGE_MAP,
  COOKIE_COUNTRY,
  CACHE_COUNTRY
} from "../components/locationLanguage.js";
import { COUNTRIES, type CountryOption } from "../components/navigationData.js";

export const COOKIE_CURRENCY = "akeezo_currency";
export const CACHE_CURRENCY = "akeezo_user_currency";
export const COOKIE_CURRENCY_MANUAL = "akeezo_currency_manual";
export const CACHE_CURRENCY_MANUAL = "akeezo_currency_manual";

export interface CurrencyContextValue {
  activeCurrency: string;
  activeSymbol: string;
  activeCountryCode: string;
  activeCountryName: string;
  currencyFormat: CurrencyFormat;
  rateToUsd: number;
  rates: Record<string, number>;
  supportedCurrencies: CurrencyOption[];
  availableCountries: CountryOption[];
  autoDetectEnabled: boolean;
  setCurrency: (currencyCode: string) => void;
  setCountry: (countryCode: string) => void;
  formatPrice: (usdAmount: number, options?: { showCode?: boolean }) => string;
  formatPriceRange: (rawPrice: string) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export interface CurrencyProviderProps {
  children: ReactNode;
  currencySettings?: CurrencySettings;
}

export function getSavedCurrencyCode(): string | null {
  if (typeof window === "undefined") return null;
  const cookieVal = getCookie(COOKIE_CURRENCY);
  if (cookieVal) return cookieVal.toUpperCase();
  try {
    const cached = localStorage.getItem(CACHE_CURRENCY);
    if (cached) return cached.toUpperCase();
  } catch (e) {}
  return null;
}

export function isManualCurrencyPreference(): boolean {
  if (typeof window === "undefined") return false;
  const cookieVal = getCookie(COOKIE_CURRENCY_MANUAL);
  if (cookieVal === "true") return true;
  try {
    return localStorage.getItem(CACHE_CURRENCY_MANUAL) === "true";
  } catch (e) {}
  return false;
}

export function saveUserCurrencyPreference(
  currencyCode: string,
  countryCode?: string,
  isManual = true
): void {
  const code = currencyCode.toUpperCase();
  setCookie(COOKIE_CURRENCY, code);
  if (isManual) {
    setCookie(COOKIE_CURRENCY_MANUAL, "true");
  }
  try {
    localStorage.setItem(CACHE_CURRENCY, code);
    if (isManual) {
      localStorage.setItem(CACHE_CURRENCY_MANUAL, "true");
    }
  } catch (e) {}

  if (countryCode) {
    const cCode = countryCode.toUpperCase();
    setCookie(COOKIE_COUNTRY, cCode);
    try {
      localStorage.setItem(CACHE_COUNTRY, cCode);
    } catch (e) {}
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("akeezo:currency-change", {
        detail: { currencyCode: code, countryCode, isManual }
      })
    );
  }
}

function buildAvailableCountries(
  supportedCurrencies: CurrencyOption[],
  rates: Record<string, number>
): CountryOption[] {
  const activeCurrencies = supportedCurrencies.filter((c) => c.isActive !== false);
  const result: CountryOption[] = [];
  const seenCodes = new Set<string>();

  // First include currencies configured in Admin Panel (preserving order & admin rates)
  for (const sc of activeCurrencies) {
    const upperCode = sc.code.toUpperCase();
    const baseCountry =
      COUNTRIES.find((c) => c.currencyCode.toUpperCase() === upperCode) ||
      COUNTRIES.find((c) => sc.countryCode && c.countryCode.toUpperCase() === sc.countryCode.toUpperCase());
    const mapEntry = sc.countryCode ? COUNTRY_LANGUAGE_MAP[sc.countryCode.toUpperCase()] : undefined;

    const countryCode = (sc.countryCode || baseCountry?.countryCode || upperCode.slice(0, 2)).toUpperCase();
    const countryName = mapEntry?.countryName || baseCountry?.countryName || sc.name;
    const flagUrl = sc.flagUrl || mapEntry?.flag || baseCountry?.flagUrl || `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
    const rateToUsd = rates[upperCode] ?? sc.rateToUsd ?? baseCountry?.rateToUsd ?? 1;

    result.push({
      countryCode,
      countryName,
      flagUrl,
      currencyCode: upperCode,
      currencySymbol: sc.symbol || baseCountry?.currencySymbol || "$",
      currencyName: sc.name || baseCountry?.currencyName || upperCode,
      rateToUsd,
      language: baseCountry?.language || "English",
      languageLocal: baseCountry?.languageLocal || "English"
    });
    seenCodes.add(`${countryCode}:${upperCode}`);
  }

  // Ensure all default COUNTRIES are represented if not disabled
  for (const c of COUNTRIES) {
    const upperCurr = c.currencyCode.toUpperCase();
    const disabledInAdmin = supportedCurrencies.some(
      (sc) => sc.code.toUpperCase() === upperCurr && sc.isActive === false
    );
    if (!disabledInAdmin && !result.some((r) => r.currencyCode === upperCurr && r.countryCode === c.countryCode)) {
      result.push({
        ...c,
        rateToUsd: rates[upperCurr] ?? c.rateToUsd
      });
    }
  }

  return result;
}

function resolveDefaultCountryForCurrency(
  currencyCode: string,
  supportedCurrencies: CurrencyOption[]
): { countryCode: string; countryName: string; symbol: string } {
  const upper = currencyCode.toUpperCase();
  const fromSupported = supportedCurrencies.find((c) => c.code.toUpperCase() === upper);
  const fromCountries = COUNTRIES.find((c) => c.currencyCode.toUpperCase() === upper);
  const countryCode = (fromSupported?.countryCode || fromCountries?.countryCode || "US").toUpperCase();
  const mapEntry = COUNTRY_LANGUAGE_MAP[countryCode];
  return {
    countryCode,
    countryName: mapEntry?.countryName || fromCountries?.countryName || fromSupported?.name || "United States",
    symbol: fromSupported?.symbol || fromCountries?.currencySymbol || mapEntry?.symbol || "$"
  };
}

export function CurrencyProvider({ children, currencySettings }: CurrencyProviderProps) {
  const mergedSettings = useMemo(() => {
    return {
      ...DEFAULT_CURRENCY_SETTINGS,
      ...(currencySettings || {}),
      rates: {
        ...DEFAULT_CURRENCY_RATES,
        ...(currencySettings?.rates || {})
      },
      supportedCurrencies:
        currencySettings?.supportedCurrencies && currencySettings.supportedCurrencies.length > 0
          ? currencySettings.supportedCurrencies
          : DEFAULT_SUPPORTED_CURRENCIES
    };
  }, [currencySettings]);

  const defaultCurrencyCode = (mergedSettings.defaultCurrency || "USD").toUpperCase();
  const defaultResolved = useMemo(
    () => resolveDefaultCountryForCurrency(defaultCurrencyCode, mergedSettings.supportedCurrencies),
    [defaultCurrencyCode, mergedSettings.supportedCurrencies]
  );
  const defaultSymbol = mergedSettings.defaultCurrencySymbol || defaultResolved.symbol || "$";
  const defaultFormat = (mergedSettings.defaultFormat as CurrencyFormat) || "symbol_first";

  const [activeCurrency, setActiveCurrencyState] = useState<string>(defaultCurrencyCode);
  const [activeSymbol, setActiveSymbolState] = useState<string>(defaultSymbol);
  const [activeCountryCode, setActiveCountryCodeState] = useState<string>(defaultResolved.countryCode);
  const [activeCountryName, setActiveCountryNameState] = useState<string>(defaultResolved.countryName);

  const rates = mergedSettings.rates;
  const rateToUsd = rates[activeCurrency] ?? 1;

  const availableCountries = useMemo(
    () => buildAvailableCountries(mergedSettings.supportedCurrencies, rates),
    [mergedSettings.supportedCurrencies, rates]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    let mounted = true;

    async function initializeCurrency() {
      const manual = isManualCurrencyPreference();
      const savedCurrency = getSavedCurrencyCode();
      const savedCountry =
        getCookie(COOKIE_COUNTRY) ||
        (typeof localStorage !== "undefined" ? localStorage.getItem(CACHE_COUNTRY) : null);

      // 1. Respect explicit user manual choice if present
      if (manual && savedCurrency) {
        const resolved = resolveDefaultCountryForCurrency(savedCurrency, mergedSettings.supportedCurrencies);
        const countryCode = (savedCountry && COUNTRY_LANGUAGE_MAP[savedCountry.toUpperCase()])
          ? savedCountry.toUpperCase()
          : resolved.countryCode;
        const countryName = COUNTRY_LANGUAGE_MAP[countryCode]?.countryName || resolved.countryName;
        if (mounted) {
          setActiveCurrencyState(savedCurrency);
          setActiveSymbolState(resolved.symbol);
          setActiveCountryCodeState(countryCode);
          setActiveCountryNameState(countryName);
        }
        return;
      }

      // 2. If auto-detection is enabled by Admin Panel
      if (mergedSettings.autoDetectLocationCurrency !== false) {
        try {
          const loc = await detectUserLocationAndLanguage();
          if (!mounted) return;

          if (loc.currencyCode) {
            const code = loc.currencyCode.toUpperCase();
            const foundInSupported = mergedSettings.supportedCurrencies.find(
              (c) => c.code.toUpperCase() === code && c.isActive !== false
            );
            // If supported currency exists or falls in COUNTRY_LANGUAGE_MAP, apply it
            if (foundInSupported || COUNTRY_LANGUAGE_MAP[loc.countryCode]) {
              const symbol = foundInSupported?.symbol || loc.currencySymbol || "$";
              setActiveCurrencyState(code);
              setActiveSymbolState(symbol);
              setActiveCountryCodeState(loc.countryCode);
              setActiveCountryNameState(loc.countryName);
              return;
            }
          }
        } catch (e) {
          // Graceful fallback to admin default
        }
      }

      // 3. Fallback to Admin Panel default currency
      if (mounted) {
        setActiveCurrencyState(defaultCurrencyCode);
        setActiveSymbolState(defaultSymbol);
        setActiveCountryCodeState(defaultResolved.countryCode);
        setActiveCountryNameState(defaultResolved.countryName);
      }
    }

    initializeCurrency();

    const handleCurrencyEvent = (e: Event) => {
      const custom = e as CustomEvent<{ currencyCode?: string; countryCode?: string }>;
      if (custom.detail?.currencyCode) {
        const code = custom.detail.currencyCode.toUpperCase();
        const resolved = resolveDefaultCountryForCurrency(code, mergedSettings.supportedCurrencies);
        setActiveCurrencyState(code);
        setActiveSymbolState(resolved.symbol);
      }
      if (custom.detail?.countryCode) {
        const cCode = custom.detail.countryCode.toUpperCase();
        const mapItem = COUNTRY_LANGUAGE_MAP[cCode];
        if (mapItem) {
          setActiveCountryCodeState(cCode);
          setActiveCountryNameState(mapItem.countryName);
        }
      }
    };

    window.addEventListener("akeezo:currency-change", handleCurrencyEvent);

    return () => {
      mounted = false;
      window.removeEventListener("akeezo:currency-change", handleCurrencyEvent);
    };
  }, [mergedSettings, defaultCurrencyCode, defaultSymbol, defaultResolved]);

  const setCurrency = (currencyCode: string) => {
    const code = currencyCode.toUpperCase();
    const resolved = resolveDefaultCountryForCurrency(code, mergedSettings.supportedCurrencies);
    setActiveCurrencyState(code);
    setActiveSymbolState(resolved.symbol);
    setActiveCountryCodeState(resolved.countryCode);
    setActiveCountryNameState(resolved.countryName);
    saveUserCurrencyPreference(code, resolved.countryCode, true);
  };

  const setCountry = (countryCode: string) => {
    const code = countryCode.toUpperCase();
    const mapItem = COUNTRY_LANGUAGE_MAP[code];
    const countryOption = availableCountries.find((c) => c.countryCode.toUpperCase() === code) ||
      COUNTRIES.find((c) => c.countryCode.toUpperCase() === code);

    const countryName = mapItem?.countryName || countryOption?.countryName || code;
    const currCode = (mapItem?.currency || countryOption?.currencyCode || activeCurrency).toUpperCase();
    const supported = mergedSettings.supportedCurrencies.find((c) => c.code.toUpperCase() === currCode);
    const symbol = supported?.symbol || mapItem?.symbol || countryOption?.currencySymbol || activeSymbol;

    setActiveCountryCodeState(code);
    setActiveCountryNameState(countryName);
    setActiveCurrencyState(currCode);
    setActiveSymbolState(symbol);

    saveUserCurrencyPreference(currCode, code, true);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("akeezo:country-change", {
          detail: { countryCode: code, currencyCode: currCode }
        })
      );
    }
  };

  const formatPrice = (usdAmount: number, options?: { showCode?: boolean }): string => {
    const formatToUse: CurrencyFormat = options?.showCode ? "symbol_and_code" : defaultFormat;
    return formatCurrencyAmount(usdAmount, activeCurrency, activeSymbol, formatToUse, rateToUsd);
  };

  const formatPriceRange = (rawPrice: string): string => {
    return convertAndFormatPriceRange(rawPrice, activeCurrency, activeSymbol, rateToUsd, defaultFormat);
  };

  const contextValue: CurrencyContextValue = {
    activeCurrency,
    activeSymbol,
    activeCountryCode,
    activeCountryName,
    currencyFormat: defaultFormat,
    rateToUsd,
    rates,
    supportedCurrencies: mergedSettings.supportedCurrencies,
    availableCountries,
    autoDetectEnabled: mergedSettings.autoDetectLocationCurrency !== false,
    setCurrency,
    setCountry,
    formatPrice,
    formatPriceRange
  };

  return React.createElement(CurrencyContext.Provider, { value: contextValue }, children);
}

export function useCurrency(fallbackCurrencySettings?: CurrencySettings): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    const merged = {
      ...DEFAULT_CURRENCY_SETTINGS,
      ...(fallbackCurrencySettings || {}),
      rates: {
        ...DEFAULT_CURRENCY_RATES,
        ...(fallbackCurrencySettings?.rates || {})
      },
      supportedCurrencies:
        fallbackCurrencySettings?.supportedCurrencies && fallbackCurrencySettings.supportedCurrencies.length > 0
          ? fallbackCurrencySettings.supportedCurrencies
          : DEFAULT_SUPPORTED_CURRENCIES
    };
    const code = (merged.defaultCurrency || "USD").toUpperCase();
    const resolved = resolveDefaultCountryForCurrency(code, merged.supportedCurrencies);
    const sym = merged.defaultCurrencySymbol || resolved.symbol || "$";
    const fmt = (merged.defaultFormat as CurrencyFormat) || "symbol_first";
    const rate = merged.rates[code] ?? 1;

    return {
      activeCurrency: code,
      activeSymbol: sym,
      activeCountryCode: resolved.countryCode,
      activeCountryName: resolved.countryName,
      currencyFormat: fmt,
      rateToUsd: rate,
      rates: merged.rates,
      supportedCurrencies: merged.supportedCurrencies,
      availableCountries: buildAvailableCountries(merged.supportedCurrencies, merged.rates),
      autoDetectEnabled: merged.autoDetectLocationCurrency !== false,
      setCurrency: () => {},
      setCountry: () => {},
      formatPrice: (amt, options) =>
        formatCurrencyAmount(amt, code, sym, options?.showCode ? "symbol_and_code" : fmt, rate),
      formatPriceRange: (raw) =>
        convertAndFormatPriceRange(raw, code, sym, rate, fmt)
    };
  }
  return ctx;
}
