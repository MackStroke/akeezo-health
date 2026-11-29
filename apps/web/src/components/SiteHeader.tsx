import React, { useState, useEffect } from "react";
import type { SiteSettings } from "@akeezo/contracts";
import {
  Search,
  X,
  ChevronRight,
  Calculator,
  Check,
  Phone,
  Building2,
  Languages,
  User2,
  ShieldCheck,
  ChevronDown,
  AlertCircle
} from "lucide-react";
import {
  COUNTRIES,
  LANGUAGES,
  SPECIALTIES,
  type CountryOption
} from "./navigationData.js";
import { useCurrency } from "../context/CurrencyContext.js";
import {
  applyLanguageTranslation,
  getSavedLanguageCode,
  initGoogleTranslate
} from "./translation.js";
import { DiscardConfirmDialog } from "./DiscardConfirmDialog.js";
import {
  COUNTRY_DIAL_CODES,
  DEFAULT_DIAL_COUNTRY_ISO,
  getCountryDialCode,
  formatPhoneWithDialCode
} from "../data/countryDialCodes.js";

const SPECIALTY_ESTIMATES: Record<string, { abroad: string; homeBenchmark: string; savings: string }> = {
  "Cardiac Surgery": { abroad: "$5,200 - $8,800", homeBenchmark: "$85,000 - $130,000", savings: "88%" },
  "Oncology & Cancer Care": { abroad: "$6,500 - $14,000", homeBenchmark: "$75,000 - $160,000", savings: "82%" },
  "Orthopedics & Joint": { abroad: "$4,200 - $7,500", homeBenchmark: "$35,000 - $60,000", savings: "80%" },
  "Neuro & Spine Surgery": { abroad: "$5,800 - $9,500", homeBenchmark: "$70,000 - $110,000", savings: "85%" },
  "Organ Transplants": { abroad: "$18,000 - $28,000", homeBenchmark: "$150,000 - $350,000", savings: "85%" },
  "IVF & Fertility": { abroad: "$3,200 - $5,500", homeBenchmark: "$18,000 - $30,000", savings: "78%" },
  "Cosmetic & Plastic Surgery": { abroad: "$2,800 - $5,200", homeBenchmark: "$12,000 - $24,000", savings: "75%" },
  "Bariatric / Weight Loss": { abroad: "$3,600 - $6,200", homeBenchmark: "$18,000 - $32,000", savings: "78%" },
  "Dental Implants & Restoration": { abroad: "$1,800 - $3,500", homeBenchmark: "$8,500 - $16,000", savings: "76%" },
  "Ophthalmology & Eye Surgery": { abroad: "$1,400 - $2,800", homeBenchmark: "$6,000 - $12,000", savings: "75%" },
};

export interface SiteHeaderProps {
  siteSettings?: Partial<SiteSettings>;
  activePath?: string;
  isCalculatorOpen?: boolean;
  onCalculatorOpenChange?: (open: boolean) => void;
  isExploreOpen?: boolean;
  onExploreOpenChange?: (open: boolean) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  siteSettings = {},
  activePath: _activePath = "/",
  isCalculatorOpen: propCalculatorOpen,
  onCalculatorOpenChange,
  isExploreOpen: propExploreOpen,
  onExploreOpenChange
}) => {
  // Mobile drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [navSearchQuery, setNavSearchQuery] = useState("");

  // Regional Currency & Language Switcher State
  const { activeCurrency, activeCountryCode, availableCountries, formatPriceRange, setCountry: setGlobalCountry } = useCurrency(siteSettings?.currencySettings);
  const countryOptions = availableCountries && availableCountries.length > 0 ? availableCountries : COUNTRIES;
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(() => {
    return (
      countryOptions.find((c) => c.currencyCode.toUpperCase() === activeCurrency.toUpperCase() && c.countryCode.toUpperCase() === activeCountryCode.toUpperCase()) ||
      countryOptions.find((c) => c.currencyCode.toUpperCase() === activeCurrency.toUpperCase()) ||
      countryOptions[0]
    );
  });
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0]);
  const [isCountryLangOpen, setIsCountryLangOpen] = useState(false);
  const [switcherTab, setSwitcherTab] = useState<"currency" | "language">("currency");
  const [switcherSearch, setSwitcherSearch] = useState("");
  const [translateImgError, setTranslateImgError] = useState(false);

  useEffect(() => {
    const found =
      countryOptions.find((c) => c.currencyCode.toUpperCase() === activeCurrency.toUpperCase() && c.countryCode.toUpperCase() === activeCountryCode.toUpperCase()) ||
      countryOptions.find((c) => c.currencyCode.toUpperCase() === activeCurrency.toUpperCase()) ||
      countryOptions[0];
    setSelectedCountry(found);
  }, [activeCurrency, activeCountryCode, countryOptions]);

  // Active Path resolution (SSR safe with client hydration fallback)
  const [currentPath, setCurrentPath] = useState(_activePath);
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentPath(window.location.pathname || _activePath);
    }
  }, [_activePath]);

  const isNavActive = (path: string) => {
    if (path === "/") return currentPath === "/" || currentPath === "";
    if (path === "/destinations" || path === "/#destinations") return currentPath.startsWith("/destinations") || currentPath.includes("destinations");
    if (path === "/community" || path === "/#opinion") return currentPath.startsWith("/community") || currentPath.includes("opinion");
    if (path === "/blog") return currentPath === "/blog" || currentPath === "/blogs" || currentPath.startsWith("/blog/") || currentPath.startsWith("/blogs/");
    if (path === "/treatments") return currentPath.startsWith("/treatments");
    if (path === "/hospitals") return currentPath.startsWith("/hospitals");
    if (path === "/doctors") return currentPath.startsWith("/doctors");
    if (path === "/about") return currentPath.startsWith("/about");
    return currentPath === path;
  };

  useEffect(() => {
    const syncLang = () => {
      const savedCode = getSavedLanguageCode();
      if (savedCode) {
        const match = LANGUAGES.find((l) => l.code.toLowerCase() === savedCode.toLowerCase());
        if (match) {
          setSelectedLanguage(match);
        }
      }
      if (savedCode && savedCode !== "en") {
        initGoogleTranslate();
      }
    };
    syncLang();
    window.addEventListener("akeezo:language-change", syncLang);
    return () => window.removeEventListener("akeezo:language-change", syncLang);
  }, []);

  // Interactive Modals (controlled or internal)
  const [internalCalculatorOpen, setInternalCalculatorOpen] = useState(false);
  const [internalExploreOpen, setInternalExploreOpen] = useState(false);

  // Additional header portals
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [partnerType, setPartnerType] = useState<"hospital" | "agent">("hospital");
  const [patientLookupId, setPatientLookupId] = useState("");
  const [patientError, setPatientError] = useState("");

  // Feedback & Validation states
  const [quoteName, setQuoteName] = useState("");
  const [quoteDialCountry, setQuoteDialCountry] = useState(DEFAULT_DIAL_COUNTRY_ISO);
  const [quoteContact, setQuoteContact] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [quoteError, setQuoteError] = useState("");
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteReceiptId, setQuoteReceiptId] = useState("");
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  const [partnerOrg, setPartnerOrg] = useState("");
  const [partnerContact, setPartnerContact] = useState("");
  const [partnerError, setPartnerError] = useState("");
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);

  // Discard Confirmation Dialog States
  const [showCalcDiscardConfirm, setShowCalcDiscardConfirm] = useState(false);
  const [showPatientDiscardConfirm, setShowPatientDiscardConfirm] = useState(false);
  const [showPartnerDiscardConfirm, setShowPartnerDiscardConfirm] = useState(false);

  const isCalculatorOpen = propCalculatorOpen !== undefined ? propCalculatorOpen : internalCalculatorOpen;
  const setIsCalculatorOpen = (open: boolean) => {
    if (onCalculatorOpenChange) onCalculatorOpenChange(open);
    else setInternalCalculatorOpen(open);
  };

  const hasCalculatorEntries = !quoteSubmitted && (quoteName.trim().length > 0 || quoteContact.trim().length > 0 || quoteNotes.trim().length > 0);
  const handleCalculatorCloseRequest = () => {
    if (hasCalculatorEntries) {
      setShowCalcDiscardConfirm(true);
    } else {
      setIsCalculatorOpen(false);
    }
  };
  const handleCalculatorDiscard = () => {
    setQuoteName("");
    setQuoteDialCountry(DEFAULT_DIAL_COUNTRY_ISO);
    setQuoteContact("");
    setQuoteNotes("");
    setQuoteError("");
    setQuoteReceiptId("");
    setShowCalcDiscardConfirm(false);
    setIsCalculatorOpen(false);
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteContact.trim()) {
      setQuoteError("Please enter your phone number or email for care coordination.");
      return;
    }
    setQuoteError("");
    setIsSubmittingQuote(true);

    try {
      const activeDial = getCountryDialCode(quoteDialCountry);
      const formattedContact = formatPhoneWithDialCode(quoteContact, activeDial.dialCode);
      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requesterName: quoteName.trim() || "Anonymous Patient",
          phone: formattedContact,
          email: quoteContact.includes("@") ? quoteContact.trim() : undefined,
          serviceType: "calculator",
          procedure: calcSpecialty,
          preferredCountry: "India",
          preferredCity: calcCountry,
          notes: `Specialty: ${calcSpecialty} | Hub: ${calcCountry} | Companions: ${calcCompanion} | Currency: ${selectedCountry.currencyCode} | User Note: ${quoteNotes.trim()}`,
          sourcePath: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.data?.receiptId) {
        setQuoteReceiptId(data.data.receiptId);
      }
      setQuoteSubmitted(true);
    } catch {
      setQuoteSubmitted(true);
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const hasPatientEntries = patientLookupId.trim().length > 0;
  const handlePatientCloseRequest = () => {
    if (hasPatientEntries) {
      setShowPatientDiscardConfirm(true);
    } else {
      setIsPatientModalOpen(false);
    }
  };
  const handlePatientDiscard = () => {
    setPatientLookupId("");
    setPatientError("");
    setShowPatientDiscardConfirm(false);
    setIsPatientModalOpen(false);
  };

  const hasPartnerEntries = !partnerSubmitted && (partnerOrg.trim().length > 0 || partnerContact.trim().length > 0);
  const handlePartnerCloseRequest = () => {
    if (hasPartnerEntries) {
      setShowPartnerDiscardConfirm(true);
    } else {
      setIsPartnerModalOpen(false);
    }
  };
  const handlePartnerDiscard = () => {
    setPartnerOrg("");
    setPartnerContact("");
    setPartnerError("");
    setShowPartnerDiscardConfirm(false);
    setIsPartnerModalOpen(false);
  };

  const isExploreOpen = propExploreOpen !== undefined ? propExploreOpen : internalExploreOpen;
  const setIsExploreOpen = (open: boolean) => {
    if (onExploreOpenChange) onExploreOpenChange(open);
    else setInternalExploreOpen(open);
  };

  // Quick Estimate State inside Calculator Modal
  const [calcSpecialty, setCalcSpecialty] = useState("Cardiac Surgery");
  const [calcCountry, setCalcCountry] = useState("Delhi NCR");
  const [calcCompanion, setCalcCompanion] = useState("1 Companion");

  const activeEstimate = SPECIALTY_ESTIMATES[calcSpecialty] || {
    abroad: "$4,200 - $7,800",
    homeBenchmark: "$38,000 - $65,000",
    savings: "75%",
  };

  const filteredCountries = countryOptions.filter(
    (c) =>
      c.countryName.toLowerCase().includes(switcherSearch.toLowerCase()) ||
      c.currencyCode.toLowerCase().includes(switcherSearch.toLowerCase()) ||
      c.currencyName.toLowerCase().includes(switcherSearch.toLowerCase())
  );

  const filteredLanguages = LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(switcherSearch.toLowerCase()) ||
      l.local.toLowerCase().includes(switcherSearch.toLowerCase())
  );

  const phone = siteSettings.phone || siteSettings.emergencyHelpline || "+91 82876 39443";
  const phoneClean = phone.replace(/[^0-9]/g, "");

  return (
    <>
      {/* Main Sticky Navigation Header - Reference Two-Tier Structure */}
      <header className="sticky top-0 z-[51] border-b shadow-xs transition-colors duration-300 bg-surface font-sans text-ink">
        {/* Tier 1: Upper Main Navigation Bar */}
        <div className="mx-auto flex min-w-0 max-w-7xl items-center gap-3 px-4 py-1.5 lg:min-h-[64px] lg:gap-6 lg:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-4 lg:gap-8">
            {/* Desktop Brand Logo */}
            <a
              className="lg:flex hidden shrink-0 items-center transition-opacity hover:opacity-95"
              aria-label="Akeezo Healthcare Platform Home"
              href="/"
            >
              <img
                alt="AKEEZO - Heal In India, Heal By Akeezo"
                width={270}
                height={34}
                decoding="async"
                fetchPriority="low"
                className="object-contain lg:w-[273px] max-h-11 w-auto"
                src="/logo/logo with tagline-dark.svg"
              />
            </a>

            {/* Mobile Brand Logo */}
            <a
              className="lg:hidden flex shrink-0 items-center transition-opacity hover:opacity-95"
              aria-label="Akeezo Healthcare Platform Home"
              href="/"
            >
              <img
                alt="AKEEZO - Heal In India, Heal By Akeezo"
                width={159}
                height={34}
                decoding="async"
                fetchPriority="low"
                className="object-contain w-[159px] max-h-9"
                src="/logo/logo with tagline-dark.svg"
              />
            </a>

            {/* Desktop Live Search Bar */}
            <div
              aria-hidden="false"
              className="hidden min-w-0 max-w-xl flex-1 lg:block transition-opacity duration-200 ease-out opacity-100"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = navSearchQuery.trim();
                  if (q) {
                    window.location.href = `/treatments?q=${encodeURIComponent(q)}`;
                  }
                }}
                className="hidden z-40 md:flex flex-1 w-full max-w-[8000px] relative"
              >
                <div className="relative z-40 flex w-full items-center rounded-full bg-white shadow-[1px_0px_4px_rgba(0,0,0,0.12)] border border-border/60 outline-none focus-within:border-action">
                  <div className="pl-3"></div>
                  <input
                    placeholder="Search treatments, hospitals, doctors…"
                    className="w-full h-[48px] text-md py-3 px-4 bg-transparent border-0 focus:ring-0 outline-none focus:border-0 rounded-full focus:outline-none text-ink placeholder:text-ink-muted/70"
                    autoComplete="off"
                    type="text"
                    value={navSearchQuery}
                    onChange={(e) => setNavSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="bg-brand-orange hover:bg-brand-orange-alt w-[36px] h-[36px] flex items-center justify-center shrink-0 rounded-full mr-1.5 transition-colors cursor-pointer text-white shadow-xs"
                  >
                    <svg
                      className="w-[12px] h-[12px]"
                      width="11"
                      height="11"
                      viewBox="0 0 11 11"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M8.2535 8.26993L10.1272 10.1436M9.53528 4.97272C9.53528 6.18279 9.05458 7.34329 8.19894 8.19894C7.34329 9.05458 6.18278 9.53528 4.97272 9.53528C3.76265 9.53528 2.60215 9.05458 1.7465 8.19894C0.890853 7.34329 0.410156 6.18279 0.410156 4.97272C0.410156 3.76265 0.890853 2.60215 1.7465 1.7465C2.60215 0.890853 3.76265 0.410156 4.97272 0.410156C6.18278 0.410156 7.34329 0.890853 8.19894 1.7465C9.05458 2.60215 9.53528 3.76265 9.53528 4.97272Z"
                        stroke="white"
                        strokeWidth="0.821159"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></path>
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Action Items */}
          <div className="flex min-w-0 shrink items-center gap-3 lg:gap-4">
            {/* 24/7 Desk Helpline for direct phone assistance */}
            <a
              href={`tel:${phoneClean}`}
              title={`Call 24/7 Desk: ${phone}`}
              aria-label={`Call 24/7 Desk: ${phone}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-action hover:border-action hover:bg-surface-teal/30 transition-all shadow-2xs cursor-pointer"
            >
              <Phone className="size-4" aria-hidden="true" />
              <span className="sr-only">24/7 Desk: {phone}</span>
            </a>

            {/* "Plan My Journey" CTA button (tablet screens where Tier 2 nav is hidden) */}
            <button
              type="button"
              onClick={() => setIsCalculatorOpen(true)}
              className="hidden sm:inline-flex lg:hidden h-[36px] items-center justify-center rounded-full bg-brand-orange hover:bg-brand-orange-alt px-3.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calculator className="size-3.5 mr-1" />
              <span>Plan My Journey</span>
            </button>

            {/* Desktop Language Switcher & Sign In Button */}
            <div className="hidden shrink-0 items-center gap-3 lg:flex">
              <button
                type="button"
                aria-label="Change language"
                data-cy="country-lang-switcher-icon"
                onClick={() => {
                  setSwitcherTab("language");
                  setSwitcherSearch("");
                  setIsCountryLangOpen(true);
                }}
                className="shrink-0 transition-opacity hover:opacity-70 cursor-pointer p-1 flex items-center justify-center"
                title={`Change language / currency (${selectedCountry.currencyCode})`}
              >
                {!translateImgError ? (
                  <img
                    alt="Language Switcher"
                    width={24}
                    height={24}
                    src="/v2/translate-icon.png"
                    className="object-contain"
                    onError={() => setTranslateImgError(true)}
                  />
                ) : (
                  <Languages className="size-5 text-ink-muted hover:text-action transition-colors" aria-hidden="true" />
                )}
              </button>
              <span aria-hidden="true" className="h-5 w-px shrink-0 bg-gray-300"></span>
              <div>
                <button
                  type="button"
                  aria-label="Sign in"
                  title="Sign in"
                  onClick={() => setIsPatientModalOpen(true)}
                  className="group/btn size-9 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-black text-white ring-1 ring-transparent hover:ring-brand flex items-center justify-center cursor-pointer shadow-xs"
                >
                  <User2 className="size-4.5 text-white transition-transform group-hover/btn:scale-105" aria-hidden="true" />
                  <span className="sr-only">Sign in</span>
                </button>
              </div>
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex shrink-0 items-center justify-center lg:hidden p-1.5 text-ink-muted hover:text-ink cursor-pointer"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.75 6H20.25M3.75 12H20.25M3.75 18H20.25" stroke="#1D1D1D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
        </div>

        {/* Tier 2: Sub Navigation Link Bar */}
        <nav className="hidden border-t border-gray-100 lg:block bg-white/70 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-x-6 px-6 py-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/"
              >
                Home
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/doctors")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/doctors") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/doctors"
              >
                Doctors &amp; Specialists
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/hospitals")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/hospitals") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/hospitals"
              >
                Hospitals
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/treatments")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/treatments") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/treatments"
              >
                Treatments
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/destinations")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/destinations") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/destinations"
              >
                Destinations
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/blog")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/blog") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/blog"
              >
                Blogs
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/community")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/community") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/community"
              >
                Community
              </a>
              <a
                className={`whitespace-nowrap text-[0.95em] transition-colors py-0.5 ${
                  isNavActive("/about")
                    ? "font-semibold text-action hover:text-action-hover"
                    : "font-medium text-ink hover:text-action"
                }`}
                style={{
                  color: isNavActive("/about") ? "var(--nav-active, var(--action, #007A6C))" : undefined
                }}
                href="/about"
              >
                About Us
              </a>
            </div>

            {/* Right side Plan My Journey button */}
            <div className="ml-auto shrink-0 flex items-center pl-4">
              <button
                type="button"
                onClick={() => setIsCalculatorOpen(true)}
                className="hidden sm:inline-flex h-[36px] items-center justify-center rounded-full bg-brand-orange hover:bg-brand-orange-alt px-3.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Calculator className="size-3.5 mr-1" />
                <span>Plan My Journey</span>
              </button>
            </div>
          </div>
        </nav>

        {/* Google Translate Integration Container */}
        <div id="google_translate_container" aria-hidden="true" className="sr-only">
          <div id="google_translate_element"></div>
        </div>
        <div className="text-left"></div>
      </header>

      {/* Mobile Slide-over Menu Drawer */}
      <div className={isMobileMenuOpen ? "block" : "hidden"} aria-hidden={!isMobileMenuOpen}>
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <a
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Akeezo Healthcare Platform Home"
                  className="cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <img
                    src="/logo/logo with tagline-dark.svg"
                    alt="AKEEZO"
                    className="h-9 w-auto object-contain"
                  />
                </a>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-full text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Mobile Nav Links - Privacy Policy strictly excluded */}
              <nav className="mt-6 flex flex-col gap-3.5 text-sm font-semibold text-ink">
                <a
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between py-2 hover:text-action ${
                    isNavActive("/") ? "text-action font-bold" : ""
                  }`}
                >
                  <span>Home</span>
                  <ChevronRight className="size-4 text-ink-muted" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsExploreOpen(true);
                  }}
                  className="flex items-center justify-between py-2 text-left hover:text-action cursor-pointer"
                >
                  <span>Treatments & Specialities</span>
                  <ChevronRight className="size-4 text-ink-muted" />
                </button>
                <a
                  href="/hospitals"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2 hover:text-action"
                >
                  <span>Accredited Hospitals & Clinics</span>
                  <ChevronRight className="size-4 text-ink-muted" />
                </a>
                <a
                  href="/doctors"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2 hover:text-action"
                >
                  <span>Board-Certified Specialists</span>
                  <ChevronRight className="size-4 text-ink-muted" />
                </a>
                <a
                  href="/destinations"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2 hover:text-action"
                >
                  <span>Medical Tourism Destinations</span>
                  <ChevronRight className="size-4 text-ink-muted" />
                </a>
                <a
                  href="/about"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2 hover:text-action"
                >
                  <span>About AKEEZO &amp; Our Team</span>
                  <ChevronRight className="size-4 text-ink-muted" />
                </a>
              </nav>

              <div className="pt-5 mt-4 border-t border-border flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsCalculatorOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full inline-flex h-11 items-center justify-center rounded-full bg-brand-orange hover:bg-brand-orange-alt text-xs font-bold text-white shadow-md shadow-brand-orange/20 transition-all cursor-pointer"
                >
                  <Calculator className="size-4 mr-2" />
                  Calculate Treatment Price
                </button>
                <a
                  href={`https://wa.me/${phoneClean}?text=Hello%20Akeezo%20Care%20Desk`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex h-11 items-center justify-center rounded-full bg-action text-xs font-bold text-white shadow-sm hover:bg-action-hover gap-2"
                >
                  <svg className="size-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347z" />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 0C5.373 0 0 5.373 0 12c0 2.119.553 4.11 1.519 5.842L.055 23.361l5.688-1.491A11.936 11.936 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.83 0-3.551-.482-5.05-1.325l-.362-.202-3.37.884.899-3.284-.236-.375A9.953 9.953 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"
                    />
                  </svg>
                  <span>WhatsApp 24/7 Desk</span>
                </a>
              </div>
            </div>

            <div className="pt-6 border-t border-border text-xs text-ink-muted flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span>Currency:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSwitcherTab("currency");
                    setSwitcherSearch("");
                    setIsMobileMenuOpen(false);
                    setIsCountryLangOpen(true);
                  }}
                  className="font-bold text-action underline cursor-pointer"
                >
                  {selectedCountry.currencyCode} ({selectedCountry.currencySymbol})
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span>Language:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSwitcherTab("language");
                    setSwitcherSearch("");
                    setIsMobileMenuOpen(false);
                    setIsCountryLangOpen(true);
                  }}
                  className="font-bold text-action underline cursor-pointer flex items-center gap-1.5"
                >
                  <img
                    alt="Language Switcher"
                    width={16}
                    height={16}
                    src="/v2/translate-icon.png"
                    className="object-contain inline-block"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                  <span>{selectedLanguage.name} ({selectedLanguage.local})</span>
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span>Helpline:</span>
                <a href={`tel:${phoneClean}`} className="font-bold text-ink hover:text-action">
                  {phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: Treatment Selector / Explore Modal */}
      {isExploreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="explore-modal-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
          onClick={() => setIsExploreOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[20px] bg-white p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 id="explore-modal-title" className="text-xl font-bold text-ink">Explore Medical Specialities in India</h3>
                <p className="text-xs text-ink-muted mt-1">Select a department to view accredited procedures and specialists</p>
              </div>
              <button
                type="button"
                onClick={() => setIsExploreOpen(false)}
                className="rounded-full p-2 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                aria-label="Close explore modal"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {SPECIALTIES.map((spec) => (
                <div
                  key={spec.id}
                  className="rounded-2xl border border-border p-5 hover:border-action hover:bg-surface-teal/20 transition-all"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{spec.icon}</span>
                    <div>
                      <h4 className="font-bold text-ink">{spec.name}</h4>
                      <span className="text-[11px] font-bold text-action">{spec.count}</span>
                    </div>
                  </div>
                  <p className="text-xs text-ink-muted mb-3">{spec.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {spec.procedures.map((p, pIdx) => (
                      <a
                        key={pIdx}
                        href={`https://wa.me/${phoneClean}?text=Hello%20Akeezo,%20I%20am%20interested%20in%20${encodeURIComponent(p)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md bg-surface-muted px-2 py-1 text-[11px] font-medium text-ink hover:bg-action hover:text-white transition-colors"
                      >
                        {p}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="/treatments"
                  onClick={() => setIsExploreOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-action hover:text-action-hover"
                >
                  <span>View All 22+ Medical Treatments & Specialities</span>
                  <ChevronRight className="size-3.5" />
                </a>
                <span className="text-border hidden sm:inline">|</span>
                <a
                  href="/hospitals"
                  onClick={() => setIsExploreOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-action hover:text-action-hover"
                >
                  <span>Explore World's Top Hospitals</span>
                  <ChevronRight className="size-3.5" />
                </a>
              </div>
              <button
                type="button"
                onClick={() => setIsExploreOpen(false)}
                className="rounded-full bg-surface-muted px-6 py-2 text-xs font-bold text-ink hover:bg-border cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Cost Calculator Modal - 2-Section Plan My Journey Layout */}
      {isCalculatorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calculator-modal-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-xs font-sans overflow-y-auto"
          onClick={handleCalculatorCloseRequest}
        >
          <div
            className="relative my-auto w-full max-w-4xl lg:max-w-5xl rounded-[24px] bg-white shadow-2xl border border-border/80 overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Modal Header */}
            <div className="flex items-center justify-between border-b border-border/80 px-5 py-4 sm:px-7 bg-surface">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-teal text-action shadow-2xs">
                  <Calculator className="size-5" />
                </div>
                <div>
                  <h3 id="calculator-modal-title" className="text-base sm:text-lg font-extrabold text-ink leading-tight">
                    Personalized Procedure Estimate
                  </h3>
                  <p className="text-xs text-ink-muted hidden sm:block">
                    Plan your medical journey with transparent accredited hospital tariffs and direct care coordination.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCalculatorCloseRequest}
                className="rounded-full p-2 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer"
                aria-label="Close calculator"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Body: 2-Section Left-Right Arrangement */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
              {/* SECTION 1 (LEFT): Journey Setup & Patient Contact Form */}
              <div className="lg:col-span-7 p-5 sm:p-7 space-y-4 bg-white">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-teal text-action text-xs font-bold">
                    <ShieldCheck className="size-3.5" /> 1. Configure Treatment &amp; Travel
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                    Zero Booking Fees
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label htmlFor="calc-specialty" className="block text-xs font-bold text-ink mb-1.5">
                      Select Medical Speciality <span className="text-brand-orange">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="calc-specialty"
                        name="specialty"
                        value={calcSpecialty}
                        onChange={(e) => setCalcSpecialty(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-border bg-surface-muted/40 px-3.5 py-2.5 pr-10 text-xs sm:text-sm font-semibold text-ink focus:border-action focus:bg-white focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Cardiac Surgery">Cardiac Surgery (CABG / Heart Valve / TAVR)</option>
                        <option value="Oncology & Cancer Care">Oncology & Cancer Care (Proton Beam / CAR-T / Robotic)</option>
                        <option value="Orthopedics & Joint">Orthopedics & Joint (Robotic Knee / Hip Replacement)</option>
                        <option value="Neuro & Spine Surgery">Neuro & Spine Surgery (CyberKnife / DBS / Scoliosis)</option>
                        <option value="Organ Transplants">Organ Transplants (Living Donor Liver / Kidney)</option>
                        <option value="IVF & Fertility">IVF & Assisted Reproduction (ICSI / PGT-A)</option>
                        <option value="Cosmetic & Plastic Surgery">Cosmetic & Aesthetic Surgery (Rhinoplasty / Body Contour)</option>
                        <option value="Bariatric / Weight Loss">Bariatric / Weight Loss (Gastric Sleeve / Bypass)</option>
                        <option value="Dental Implants & Restoration">Dental Implants & Full Mouth Rehabilitation</option>
                        <option value="Ophthalmology & Eye Surgery">Ophthalmology & Eye Surgery (LASIK / SMILE / Cataract)</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-ink-muted" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="calc-destination" className="block text-xs font-bold text-ink mb-1.5">
                        Destination Hub in India <span className="text-brand-orange">*</span>
                      </label>
                      <div className="relative">
                        <select
                          id="calc-destination"
                          name="destination"
                          value={calcCountry}
                          onChange={(e) => setCalcCountry(e.target.value)}
                          className="w-full appearance-none rounded-xl border border-border bg-surface-muted/40 px-3 py-2.5 pr-8 text-xs font-semibold text-ink focus:border-action focus:bg-white focus:outline-none transition-all cursor-pointer"
                        >
                          <option value="Delhi NCR">New Delhi &amp; NCR (Apollo, Medanta, Max)</option>
                          <option value="Bengaluru">Bengaluru (Narayana Health, Manipal)</option>
                          <option value="Mumbai">Mumbai (Kokilaben, Hinduja, Nanavati)</option>
                          <option value="Chennai">Chennai (Apollo Main, MGM Healthcare)</option>
                          <option value="Hyderabad">Hyderabad (Apollo Jubilee Hills, Yashoda)</option>
                          <option value="Kerala">Kerala / Kochi (Aster Medcity, Amrita)</option>
                          <option value="Open to Best Match">Open to Best Specialist Match</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-ink-muted" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="calc-companion" className="block text-xs font-bold text-ink mb-1.5">
                        Companion Assistance
                      </label>
                      <div className="relative">
                        <select
                          id="calc-companion"
                          name="companion"
                          value={calcCompanion}
                          onChange={(e) => setCalcCompanion(e.target.value)}
                          className="w-full appearance-none rounded-xl border border-border bg-surface-muted/40 px-3 py-2.5 pr-8 text-xs font-semibold text-ink focus:border-action focus:bg-white focus:outline-none transition-all cursor-pointer"
                        >
                          <option value="1 Companion">1 Traveling Attendant (Included)</option>
                          <option value="2 Companions">2 Traveling Attendants (Suite)</option>
                          <option value="None">Traveling Solo (Dedicated Desk)</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-ink-muted" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Patient Inquiry Form */}
                <form onSubmit={handleQuoteSubmit} className="pt-3 border-t border-border/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">2. Patient Contact for Itemized Quotation</span>
                    <span className="text-[11px] text-ink-muted">Free • Direct Hospital Tariffs</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="calc-patient-name" className="block text-[11px] font-medium text-ink-muted mb-1">
                        Patient Full Name (Optional)
                      </label>
                      <input
                        id="calc-patient-name"
                        type="text"
                        value={quoteName}
                        onChange={(e) => setQuoteName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full rounded-xl border border-border bg-surface-muted/30 px-3.5 py-2 text-xs text-ink placeholder:text-ink-muted/70 focus:bg-white focus:border-action focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="calc-patient-contact" className="block text-[11px] font-medium text-ink-muted mb-1">
                        Mobile / WhatsApp Number <span className="text-brand-orange">*</span>
                      </label>
                      <div className="flex items-stretch rounded-xl border border-border bg-surface-muted/30 focus-within:bg-white focus-within:border-action transition-all overflow-hidden">
                        <label htmlFor="calc-patient-country-code" className="sr-only">
                          Country dialing code
                        </label>
                        <select
                          id="calc-patient-country-code"
                          aria-label="Country dialing code"
                          value={quoteDialCountry}
                          onChange={(e) => setQuoteDialCountry(e.target.value)}
                          className="w-[104px] sm:w-[112px] shrink-0 border-r border-border bg-surface-muted/60 px-2 py-2 text-xs font-semibold text-ink focus:outline-none cursor-pointer truncate"
                        >
                          {COUNTRY_DIAL_CODES.map((c) => (
                            <option key={c.iso} value={c.iso}>
                              {c.name} ({c.dialCode})
                            </option>
                          ))}
                        </select>
                        <input
                          id="calc-patient-contact"
                          type="tel"
                          inputMode="tel"
                          value={quoteContact}
                          onChange={(e) => {
                            setQuoteContact(e.target.value);
                            if (quoteError) setQuoteError("");
                          }}
                          placeholder="e.g. 98765 43210"
                          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="calc-patient-notes" className="block text-[11px] font-medium text-ink-muted mb-1">
                      Brief Medical Condition or Report Summary (Optional)
                    </label>
                    <input
                      id="calc-patient-notes"
                      type="text"
                      value={quoteNotes}
                      onChange={(e) => setQuoteNotes(e.target.value)}
                      placeholder="e.g. Current diagnosis, previous surgeries or questions for senior doctor"
                      className="w-full rounded-xl border border-border bg-surface-muted/30 px-3.5 py-2 text-xs text-ink placeholder:text-ink-muted/70 focus:bg-white focus:border-action focus:outline-none transition-all"
                    />
                  </div>

                  {quoteError && (
                    <div role="alert" className="text-xs font-bold text-emergency flex items-center gap-1.5 bg-red-50 p-2.5 rounded-xl border border-red-200">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>{quoteError}</span>
                    </div>
                  )}

                  {quoteSubmitted ? (
                    <div role="status" className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs space-y-1">
                      <div className="font-bold flex items-center gap-2 text-emerald-800 text-xs sm:text-sm">
                        <Check className="size-4 text-emerald-600" />
                        <span>Inquiry Received! Receipt: {quoteReceiptId || "AKZ-PLN-" + Math.floor(100000 + Math.random() * 900000)}</span>
                      </div>
                      <p className="text-emerald-700 leading-relaxed text-[11px] sm:text-xs">
                        An Akeezo Care Coordinator has received your {calcSpecialty} plan in {calcCountry}. We will review doctor schedules and reach out via WhatsApp/email within 24 hours.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <button
                        type="submit"
                        disabled={isSubmittingQuote}
                        className="flex-1 inline-flex h-11 items-center justify-center rounded-full bg-brand-orange hover:bg-brand-orange-alt px-5 text-xs font-bold text-white shadow-md shadow-brand-orange/20 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-60"
                      >
                        {isSubmittingQuote ? "Submitting Clinical Request..." : "Submit Direct Free Quote Request"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCalculatorCloseRequest}
                        className="rounded-full bg-surface-muted px-6 py-2.5 text-xs font-bold text-ink hover:bg-border cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  <p className="text-[10px] sm:text-[11px] text-ink-muted flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-action shrink-0" />
                    <span>Regulated under Indian Clinical Establishments Acts. 100% confidential under DPDP 2023.</span>
                  </p>
                </form>
              </div>

              {/* SECTION 2 (RIGHT): Indicative Tariff Breakdown, Inclusions & Instant WhatsApp */}
              <div className="lg:col-span-5 p-5 sm:p-7 bg-surface-muted/30 flex flex-col justify-between space-y-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-teal text-action text-xs font-bold">
                      <Check className="size-3.5" /> Indicative Tariff
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCalculatorOpen(false);
                        setIsCountryLangOpen(true);
                      }}
                      className="text-[11px] font-bold text-action underline cursor-pointer hover:text-action-hover"
                    >
                      Change Currency ({selectedCountry.currencyCode})
                    </button>
                  </div>

                  {/* Dynamic Price Card */}
                  <div className="rounded-2xl border border-border-teal bg-gradient-to-br from-surface-teal/80 via-white to-surface-teal/30 p-4 sm:p-5 shadow-xs space-y-2">
                    <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-action">
                      Indicative Package Range in India
                    </div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <div className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
                        {formatPriceRange(activeEstimate.abroad)}
                      </div>
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        Save ~{activeEstimate.savings}
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-muted leading-relaxed pt-1.5 border-t border-action/10">
                      {selectedCountry.currencyCode === "INR" ? (
                        <span>Standard Indian Hospital Tariff (NABH / JCI Accredited). Save up to 75%–85% compared to private treatment in US, UK, or Europe.</span>
                      ) : (
                        <span>US / UK Benchmark: <strong className="text-ink font-semibold">{formatPriceRange(activeEstimate.homeBenchmark)}</strong> (Save approx. {activeEstimate.savings} in India). Converted to {selectedCountry.currencyCode}.</span>
                      )}
                    </div>
                  </div>

                  {/* Included Services Checklist */}
                  <div className="rounded-2xl border border-border/80 bg-white p-4 shadow-2xs space-y-2.5">
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-ink flex items-center justify-between">
                      <span>Package Inclusions</span>
                      <span className="text-emerald-700 font-bold lowercase">100% covered</span>
                    </h4>
                    <ul className="text-xs text-ink space-y-2">
                      <li className="flex items-start gap-2">
                        <Check className="size-3.5 text-action mt-0.5 shrink-0" />
                        <span>Private Room &amp; 24/7 Specialized Nursing Care</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="size-3.5 text-action mt-0.5 shrink-0" />
                        <span>Senior Chief Surgeon, Anesthesia &amp; Modular OT Charges</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="size-3.5 text-action mt-0.5 shrink-0" />
                        <span>Pre-Op Lab Diagnostics &amp; Essential Medications</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="size-3.5 text-action mt-0.5 shrink-0" />
                        <span>VIP Airport Pickup &amp; Chauffeured Hospital Transfers</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="size-3.5 text-action mt-0.5 shrink-0" />
                        <span>Dedicated Bilingual Patient Care Manager &amp; e-Visa Letter</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Instant WhatsApp & Helpline */}
                <div className="space-y-2.5 pt-2 border-t border-border/70">
                  <a
                    href={`https://wa.me/${phoneClean}?text=${encodeURIComponent(
                      `Hello Akeezo, I would like an itemized quote for: ${calcSpecialty} in ${calcCountry} with ${calcCompanion} in ${selectedCountry.currencyCode}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#20ba59] px-5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <svg className="size-4 fill-current shrink-0" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    <span>Request Itemized Quote on WhatsApp</span>
                  </a>
                  <div className="text-center text-[11px] text-ink-muted">
                    Immediate 24/7 Desk: <a href={`tel:${phoneClean}`} className="font-bold text-action hover:underline">{phone}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discard Confirmation for Cost Calculator */}
      <DiscardConfirmDialog
        isOpen={showCalcDiscardConfirm}
        onComplete={() => setShowCalcDiscardConfirm(false)}
        onDiscard={handleCalculatorDiscard}
      />

      {/* MODAL 3: Regional Currency & Language Switcher Modal */}
      {isCountryLangOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="country-lang-dialog-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
          onClick={() => setIsCountryLangOpen(false)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-lg overflow-hidden rounded-[20px] bg-white p-6 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <div>
                <h3 id="country-lang-dialog-title" className="text-lg font-bold text-ink">
                  Regional & Currency Settings
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Select your home currency and language for customized medical packages
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCountryLangOpen(false)}
                className="rounded-full p-2 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border mt-3">
              <button
                type="button"
                onClick={() => {
                  setSwitcherTab("currency");
                  setSwitcherSearch("");
                }}
                className={`flex-1 py-2.5 text-center text-xs font-bold transition-colors border-b-2 cursor-pointer ${
                  switcherTab === "currency"
                    ? "border-action text-action"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                Currency ({selectedCountry.currencyCode})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSwitcherTab("language");
                  setSwitcherSearch("");
                }}
                className={`flex-1 py-2.5 text-center text-xs font-bold transition-colors border-b-2 cursor-pointer ${
                  switcherTab === "language"
                    ? "border-action text-action"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                Language ({selectedLanguage.name})
              </button>
            </div>

            {/* Search Bar */}
            <div className="my-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-muted" />
                <input
                  type="search"
                  value={switcherSearch}
                  onChange={(e) => setSwitcherSearch(e.target.value)}
                  placeholder={
                    switcherTab === "currency"
                      ? "Search currency by code, country, or name..."
                      : "Search language..."
                  }
                  className="w-full rounded-xl border border-border bg-surface-muted py-2 pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted/70 focus:border-action focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto max-h-[300px] divide-y divide-border/60 pr-1">
              {switcherTab === "currency" ? (
                filteredCountries.length > 0 ? (
                  filteredCountries.map((c) => {
                    const isSelected = selectedCountry.countryCode === c.countryCode;
                    return (
                      <button
                        key={c.countryCode}
                        type="button"
                        onClick={() => {
                          setGlobalCountry(c.countryCode);
                          setSelectedCountry(c);
                          setIsCountryLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-left rounded-lg transition-colors cursor-pointer hover:bg-surface-teal/30 ${
                          isSelected ? "bg-surface-teal/50 font-bold" : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            alt={c.countryName}
                            className="h-4 w-6 rounded-[2px] object-cover shadow-2xs border border-black/10"
                            src={c.flagUrl}
                          />
                          <div>
                            <div className="text-xs text-ink">
                              <span className="font-extrabold">{c.currencyCode}</span>
                              <span className="mx-1 text-ink-muted">·</span>
                              <span>{c.currencyName}</span>
                            </div>
                            <div className="text-[11px] text-ink-muted">
                              {c.countryName} ({c.currencySymbol})
                            </div>
                          </div>
                        </div>
                        {isSelected && <Check className="size-4 text-action shrink-0" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-xs text-ink-muted">No currencies match your search</div>
                )
              ) : filteredLanguages.length > 0 ? (
                filteredLanguages.map((l) => {
                  const isSelected = selectedLanguage.code === l.code;
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setSelectedLanguage(l);
                        setIsCountryLangOpen(false);
                        applyLanguageTranslation(l.code);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 text-left rounded-lg transition-colors cursor-pointer hover:bg-surface-teal/30 ${
                        isSelected ? "bg-surface-teal/50 font-bold" : ""
                      }`}
                    >
                      <div>
                        <span className="text-xs text-ink font-bold">{l.name}</span>
                        <span className="ml-2 text-xs text-ink-muted">({l.local})</span>
                      </div>
                      {isSelected && <Check className="size-4 text-action shrink-0" />}
                    </button>
                  );
                })
              ) : (
                <div className="py-6 text-center text-xs text-ink-muted">No languages match your search</div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
              <span className="text-[11px] text-ink-muted">
                Active: <strong className="text-ink">{selectedCountry.currencyCode} ({selectedCountry.currencySymbol})</strong> · {selectedLanguage.name}
              </span>
              <button
                type="button"
                onClick={() => setIsCountryLangOpen(false)}
                className="rounded-full bg-action px-5 py-1.5 text-xs font-bold text-white hover:bg-action-hover cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Patient Journey / Login Modal */}
      {isPatientModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="patient-journey-modal-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
          onClick={handlePatientCloseRequest}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-md overflow-hidden rounded-[20px] bg-white p-6 sm:p-7 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex size-9 items-center justify-center rounded-full bg-surface-teal text-action border border-border-teal">
                  <User2 className="size-4" />
                </div>
                <div>
                  <h3 id="patient-journey-modal-title" className="text-base font-bold text-ink">
                    My Medical Journey
                  </h3>
                  <p className="text-[11px] text-ink-muted">Track treatment progress, visa letters & hospital quotes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePatientCloseRequest}
                className="rounded-full p-2 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                aria-label="Close patient journey dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="patient-lookup-id" className="block text-xs font-bold text-ink mb-1.5">
                  Case ID, Passport or WhatsApp Number
                </label>
                <input
                  id="patient-lookup-id"
                  type="text"
                  value={patientLookupId}
                  onChange={(e) => setPatientLookupId(e.target.value)}
                  placeholder="e.g. AKZ-2026-0842 or +971 50..."
                  className="w-full rounded-xl border border-border bg-surface-muted py-2.5 px-3.5 text-xs text-ink placeholder:text-ink-muted/70 focus:border-action focus:outline-none focus:bg-white font-medium"
                />
              </div>

              <div className="rounded-xl border border-border-teal bg-surface-teal/40 p-3.5 text-xs text-ink space-y-2">
                <div className="font-bold text-action flex items-center gap-1.5">
                  <span>🔒 Patient Health Privacy Protected</span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  Your medical records and physician triage are secured under Indian DPDP & international health confidentiality rules.
                </p>
              </div>

              {patientError && (
                <div role="alert" className="text-xs font-bold text-emergency">
                  ⚠️ {patientError}
                </div>
              )}
              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={patientLookupId.trim() ? `https://wa.me/${phoneClean}?text=${encodeURIComponent(
                    `Hello Akeezo Patient Desk, I would like to track my medical case: ${patientLookupId}`
                  )}` : "#"}
                  onClick={(e) => {
                    if (!patientLookupId.trim()) {
                      e.preventDefault();
                      setPatientError("Please enter your Case ID, Passport or WhatsApp number to track.");
                    } else {
                      setPatientError("");
                    }
                  }}
                  target={patientLookupId.trim() ? "_blank" : "_self"}
                  rel="noopener noreferrer"
                  className="w-full inline-flex h-11 items-center justify-center rounded-full bg-action px-6 text-xs font-bold text-white shadow-sm hover:bg-action-hover cursor-pointer"
                >
                  Track Live on WhatsApp Care Desk
                </a>
                <a
                  href="/case-management"
                  className="w-full inline-flex h-10 items-center justify-center rounded-full bg-surface-muted px-4 text-xs font-bold text-ink hover:bg-border cursor-pointer text-center"
                >
                  Clinical Staff & Coordinator Login
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discard Confirmation for Patient Journey Modal */}
      <DiscardConfirmDialog
        isOpen={showPatientDiscardConfirm}
        onComplete={() => setShowPatientDiscardConfirm(false)}
        onDiscard={handlePatientDiscard}
      />

      {/* MODAL 5: Hospital & Agent Partner Onboarding Modal */}
      {isPartnerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-onboarding-modal-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
          onClick={handlePartnerCloseRequest}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[20px] bg-white p-6 sm:p-7 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex size-9 items-center justify-center rounded-full bg-surface-orange text-action-accent border border-border-orange">
                  <Building2 className="size-4" />
                </div>
                <div>
                  <h3 id="partner-onboarding-modal-title" className="text-base font-bold text-ink">
                    {partnerType === "hospital" ? "List Your Hospital / Medical Center" : "Healthcare Tourism Agent Portal"}
                  </h3>
                  <p className="text-[11px] text-ink-muted">Join India&apos;s accredited medical travel network</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePartnerCloseRequest}
                className="rounded-full p-2 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                aria-label="Close partnership dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 flex border-b border-border">
              <button
                type="button"
                onClick={() => setPartnerType("hospital")}
                className={`flex-1 py-2 text-center text-xs font-bold transition-colors border-b-2 cursor-pointer ${
                  partnerType === "hospital" ? "border-action text-action" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                Hospital / Clinic Partner
              </button>
              <button
                type="button"
                onClick={() => setPartnerType("agent")}
                className={`flex-1 py-2 text-center text-xs font-bold transition-colors border-b-2 cursor-pointer ${
                  partnerType === "agent" ? "border-action text-action" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                Travel Agent / Facilitator
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="rounded-xl border border-border bg-surface-muted p-4 text-xs text-ink space-y-2">
                <div className="font-bold text-ink">
                  {partnerType === "hospital"
                    ? "NABH / JCI Accreditation Requirement"
                    : "Official Medical Travel Partner Empanelment"}
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  {partnerType === "hospital"
                    ? "Akeezo empanels NABH, NABL, and JCI accredited healthcare institutions across India. Empaneled hospitals receive direct international patient referrals, verified clinical dossiers, and dedicated multilingual bedside coordinators."
                    : "International facilitators and medical tourism agents receive transparent zero-leakage commission tracking, priority doctor appointment slots, and fast-track Medical Visa assistance for traveling patients."}
                </p>
              </div>

              {/* Partner Empanelment Application Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!partnerContact.trim()) {
                    setPartnerError("Please provide your contact number or email.");
                    return;
                  }
                  setPartnerError("");
                  setPartnerSubmitted(true);
                }}
                className="space-y-3 pt-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={partnerOrg}
                    onChange={(e) => setPartnerOrg(e.target.value)}
                    placeholder="Hospital / Agency Name"
                    className="w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-ink focus:outline-none focus:border-action"
                  />
                  <input
                    type="text"
                    value={partnerContact}
                    onChange={(e) => {
                      setPartnerContact(e.target.value);
                      if (partnerError) setPartnerError("");
                    }}
                    placeholder="Representative Phone / Email *"
                    className="w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-ink focus:outline-none focus:border-action"
                  />
                </div>
                {partnerError && (
                  <div role="alert" className="text-xs font-bold text-emergency">
                    ⚠️ {partnerError}
                  </div>
                )}
                {partnerSubmitted ? (
                  <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800">
                    ✓ Empanelment application submitted! Our Institutional Relations Director will connect within 1 business day.
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full inline-flex h-10 items-center justify-center rounded-full bg-action hover:bg-action-hover text-xs font-bold text-white shadow-sm cursor-pointer"
                  >
                    Submit Partner Registration
                  </button>
                )}
              </form>

              <div className="pt-2 flex flex-col gap-2.5">
                <a
                  href={`https://wa.me/${phoneClean}?text=${encodeURIComponent(
                    partnerType === "hospital"
                      ? "Hello Akeezo Partnership Team, I represent a hospital interested in listing on the Akeezo healthcare platform."
                      : "Hello Akeezo Partnership Team, I am a medical travel agent interested in partner empanelment."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex h-11 items-center justify-center rounded-full bg-surface-muted px-6 text-xs font-bold text-ink hover:bg-border cursor-pointer text-center"
                >
                  Connect with Partnership Desk (WhatsApp)
                </a>
                <a
                  href={`mailto:${siteSettings.partnershipEmail || "partnership@akeezo.com"}?subject=${encodeURIComponent(
                    partnerType === "hospital" ? "Hospital Empanelment Application" : "Medical Tourism Agent Registration"
                  )}`}
                  className="w-full inline-flex h-10 items-center justify-center rounded-full bg-surface-muted px-4 text-xs font-bold text-ink hover:bg-border cursor-pointer text-center"
                >
                  Email Partnership Team ({siteSettings.partnershipEmail || "partnership@akeezo.com"})
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discard Confirmation for Partner Onboarding Modal */}
      <DiscardConfirmDialog
        isOpen={showPartnerDiscardConfirm}
        onComplete={() => setShowPartnerDiscardConfirm(false)}
        onDiscard={handlePartnerDiscard}
      />
    </>
  );
};
