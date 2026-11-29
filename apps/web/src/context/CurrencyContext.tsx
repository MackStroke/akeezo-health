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

export interface CurrencyContextValue {
  activeCurrency: string;
  activeSymbol: string;
  activeCountryCode: string;
  activeCountryName: string;
  currencyFormat: CurrencyFormat;
  rateToUsd: number;
  rates: Record<string, number>;
  supportedCurrencies: CurrencyOption[];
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

export function saveUserCurrencyPreference(currencyCode: string, countryCode?: string): void {
  const code = currencyCode.toUpperCase();
  setCookie(COOKIE_CURRENCY, code);
  try {
    localStorage.setItem(CACHE_CURRENCY, code);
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
        detail: { currencyCode: code, countryCode }
      })
    );
  }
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

  // Initial SSR state: defaults from admin panel settings
  const defaultCurrencyCode = mergedSettings.defaultCurrency || "USD";
  const defaultSymbol = mergedSettings.defaultCurrencySymbol || "$";
  const defaultFormat = (mergedSettings.defaultFormat as CurrencyFormat) || "symbol_first";

  const [activeCurrency, setActiveCurrencyState] = useState<string>(defaultCurrencyCode);
  const [activeSymbol, setActiveSymbolState] = useState<string>(defaultSymbol);
  const [activeCountryCode, setActiveCountryCodeState] = useState<string>("US");
  const [activeCountryName, setActiveCountryNameState] = useState<string>("United States");

  // Lookup helper for rates and symbols
  const rates = mergedSettings.rates;
  const rateToUsd = rates[activeCurrency] ?? 1;

  // On client mount: check saved preference or auto-detect from user location
  useEffect(() => {
    if (typeof window === "undefined") return;

    let mounted = true;

    async function initializeCurrency() {
      // 1. Check saved currency preference in cookie / localStorage
      const savedCurrency = getSavedCurrencyCode();
      const savedCountry = getCookie(COOKIE_COUNTRY) || (typeof localStorage !== "undefined" ? localStorage.getItem(CACHE_COUNTRY) : null);

      if (savedCurrency) {
        // User already has an explicit preference
        const found = mergedSettings.supportedCurrencies.find(
          (c) => c.code.toUpperCase() === savedCurrency.toUpperCase()
        );
        const symbol = found?.symbol || (COUNTRY_LANGUAGE_MAP[savedCountry || ""]?.symbol) || "$";
        if (mounted) {
          setActiveCurrencyState(savedCurrency);
          setActiveSymbolState(symbol);
          if (savedCountry && COUNTRY_LANGUAGE_MAP[savedCountry]) {
            setActiveCountryCodeState(savedCountry);
            setActiveCountryNameState(COUNTRY_LANGUAGE_MAP[savedCountry].countryName);
          }
        }
        return;
      }

      // 2. If auto-detection is enabled by admin (default true)
      if (mergedSettings.autoDetectLocationCurrency !== false) {
        try {
          const loc = await detectUserLocationAndLanguage();
          if (!mounted) return;

          if (loc.currencyCode) {
            const code = loc.currencyCode.toUpperCase();
            setActiveCurrencyState(code);
            setActiveSymbolState(loc.currencySymbol || "$");
            setActiveCountryCodeState(loc.countryCode);
            setActiveCountryNameState(loc.countryName);
            // Save to cookie so subsequent SSR / client requests stay aligned
            saveUserCurrencyPreference(code, loc.countryCode);
            return;
          }
        } catch (e) {
          // Fall back gracefully to admin default
        }
      }

      // 3. Fallback to Admin Panel default currency
      if (mounted) {
        setActiveCurrencyState(defaultCurrencyCode);
        setActiveSymbolState(defaultSymbol);
      }
    }

    initializeCurrency();

    // Listen to external currency or country change events
    const handleCurrencyEvent = (e: Event) => {
      const custom = e as CustomEvent<{ currencyCode?: string; countryCode?: string }>;
      if (custom.detail?.currencyCode) {
        const code = custom.detail.currencyCode.toUpperCase();
        const found = mergedSettings.supportedCurrencies.find((c) => c.code.toUpperCase() === code);
        setActiveCurrencyState(code);
        if (found) {
          setActiveSymbolState(found.symbol);
        }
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
  }, [mergedSettings, defaultCurrencyCode, defaultSymbol]);

  // Set Currency Action
  const setCurrency = (currencyCode: string) => {
    const code = currencyCode.toUpperCase();
    const found = mergedSettings.supportedCurrencies.find((c) => c.code.toUpperCase() === code);
    const symbol = found?.symbol || (COUNTRY_LANGUAGE_MAP[activeCountryCode]?.symbol) || "$";

    setActiveCurrencyState(code);
    setActiveSymbolState(symbol);
    saveUserCurrencyPreference(code, activeCountryCode);
  };

  // Set Country Action (also auto-syncs currency to country)
  const setCountry = (countryCode: string) => {
    const code = countryCode.toUpperCase();
    const mapItem = COUNTRY_LANGUAGE_MAP[code];
    const countryOption = COUNTRIES.find((c) => c.countryCode.toUpperCase() === code);

    const countryName = mapItem?.countryName || countryOption?.countryName || code;
    const currCode = (mapItem?.currency || countryOption?.currencyCode || activeCurrency).toUpperCase();
    const symbol = mapItem?.symbol || countryOption?.currencySymbol || activeSymbol;

    setActiveCountryCodeState(code);
    setActiveCountryNameState(countryName);
    setActiveCurrencyState(currCode);
    setActiveSymbolState(symbol);

    saveUserCurrencyPreference(currCode, code);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("akeezo:country-change", {
          detail: { countryCode: code, currencyCode: currCode }
        })
      );
    }
  };

  // Formatting helpers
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
    setCurrency,
    setCountry,
    formatPrice,
    formatPriceRange
  };

  return <CurrencyContext.Provider value={contextValue}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    // Graceful fallback if rendered outside provider (e.g. in standalone tests)
    return {
      activeCurrency: "USD",
      activeSymbol: "$",
      activeCountryCode: "US",
      activeCountryName: "United States",
      currencyFormat: "symbol_first",
      rateToUsd: 1,
      rates: DEFAULT_CURRENCY_RATES,
      supportedCurrencies: DEFAULT_SUPPORTED_CURRENCIES,
      setCurrency: () => {},
      setCountry: () => {},
      formatPrice: (amt) => formatCurrencyAmount(amt, "USD", "$", "symbol_first", 1),
      formatPriceRange: (raw) => convertAndFormatPriceRange(raw, "USD", "$", 1, "symbol_first")
    };
  }
  return ctx;
}
