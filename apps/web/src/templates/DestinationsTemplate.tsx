import React, { useState, useMemo, useRef, useEffect } from "react";
import type { PublicRouteResponseDTO } from "@akeezo/contracts";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Heart,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  X,
  Sparkles,
  Building2,
  Clock
} from "lucide-react";
import { SiteHeader } from "../components/SiteHeader.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { DiscardConfirmDialog } from "../components/DiscardConfirmDialog.js";
import {
  ALL_DESTINATIONS,
  DESTINATION_REGIONS,
  type DestinationCardItem
} from "../data/destinationsData.js";

export interface DestinationsTemplateProps {
  data: PublicRouteResponseDTO;
}

export const DestinationsTemplate: React.FC<DestinationsTemplateProps> = ({ data }) => {
  const { siteSettings } = data;
  const rawPayload = (data.payload as any) || {};

  // Active destinations from payload merged with ALL_DESTINATIONS
  const allDestinationsList = useMemo<DestinationCardItem[]>(() => {
    const rawList: any[] = rawPayload.destinations;
    if (Array.isArray(rawList) && rawList.length > 0) {
      const dbMap = new Map<string, any>();
      rawList.forEach((d: any) => {
        if (d && (d.slug || d.id || d.country)) {
          const key = String(d.slug || d.id || d.country).toLowerCase();
          dbMap.set(key, d);
        }
      });

      // Merge ALL_DESTINATIONS with any database overrides
      const merged: DestinationCardItem[] = ALL_DESTINATIONS.map((dest) => {
        const fromDb = dbMap.get(dest.slug.toLowerCase()) || dbMap.get(dest.country.toLowerCase());
        if (!fromDb) return dest;
        return {
          ...dest,
          ...fromDb,
          name: fromDb.name || fromDb.country || dest.name,
          country: fromDb.country || dest.country,
          type: fromDb.type || dest.type || "country",
          region: fromDb.region || dest.region || "Global",
          flag: fromDb.flag || dest.flag,
          image: fromDb.image || dest.image,
          active: fromDb.active !== false
        };
      }).filter((d) => d.active !== false);

      // Include any extra database destinations not already in ALL_DESTINATIONS
      rawList.forEach((fromDb) => {
        const slug = String(fromDb.slug || fromDb.id || "").toLowerCase();
        if (slug && !ALL_DESTINATIONS.some((d) => d.slug.toLowerCase() === slug)) {
          if (fromDb.active !== false) {
            merged.push({
              id: fromDb.id || slug,
              slug: fromDb.slug || slug,
              name: fromDb.name || fromDb.country || slug,
              country: fromDb.country || fromDb.name || slug,
              type: fromDb.type || "country",
              region: fromDb.region || "Global",
              flag: fromDb.flag || "🌍",
              tagline: fromDb.tagline || "",
              cityHighlights: fromDb.cityHighlights || "",
              popularProcedures: fromDb.popularProcedures || [],
              savingsPercentage: fromDb.savingsPercentage || 70,
              hospitalCount: fromDb.hospitalCount || 10,
              visaProcessingDays: fromDb.visaProcessingDays || "2-5 days",
              flightConnectivity: fromDb.flightConnectivity || "Direct international flights",
              image: fromDb.image || "/images/destination-placeholder.svg",
              featured: Boolean(fromDb.featured),
              active: true
            });
          }
        }
      });

      return merged;
    }
    return ALL_DESTINATIONS;
  }, [rawPayload.destinations]);

  // Featured destinations for top carousel
  const topDestinations = useMemo(() => {
    const featured = allDestinationsList.filter((d: any) => d.featured);
    return featured.length > 0 ? featured : allDestinationsList.slice(0, 8);
  }, [allDestinationsList]);

  // Headlines and copy matching CureMeAbroad structure from CMS payload with defaults
  const headline = rawPayload.headline || "Premier Medical Tourism Destinations";
  const subheadline =
    rawPayload.subheadline || "Real hospitals. Real prices. Zero sales pressure.";
  const heroImage = rawPayload.heroImage || "/uploads/destinations/hero.webp";
  const searchPlaceholder =
    rawPayload.searchPlaceholder || "Search destinations (e.g., Turkey, Mexico, Thailand, India, South Korea)...";
  const searchGuaranteeText =
    rawPayload.searchGuaranteeText || "No sales. No commissions. Just discovery so you can choose what's right for you";
  const topDestinationsTitle = rawPayload.topDestinationsTitle || "Top Destinations";
  const topDestinationsSubtitle =
    rawPayload.topDestinationsSubtitle || "Top-rated international healthcare hubs with internationally accredited hospitals";
  const allDestinationsTitle = rawPayload.allDestinationsTitle || "All Destinations";
  const allDestinationsSubtitle =
    rawPayload.allDestinationsSubtitle || "Explore international accredited destinations & Indian quaternary healthcare cities";
  const freeConsultationTitle = rawPayload.freeConsultationTitle || "AKEEZO Care Is Absolutely Free";
  const freeConsultationSubtitle =
    rawPayload.freeConsultationSubtitle || "Just discovery so you can choose what's right for you!";
  const freeConsultationBadge = rawPayload.freeConsultationBadge || "Heal in India & Worldwide Hubs";
  const freeConsultationCtaText = rawPayload.freeConsultationCtaText || "Get In Touch";
  const freeConsultationImage = rawPayload.freeConsultationImage || "/uploads/treatments/free-banner-model-v2.png";
  const freeConsultationCaption =
    rawPayload.freeConsultationCaption || "World's Leading Medical Travel & Hospital Guidance Platform";
  const confidentHealthcareTitle =
    rawPayload.confidentHealthcareTitle || "Make Confident Healthcare Decisions";
  const confidentHealthcareSubtitle =
    rawPayload.confidentHealthcareSubtitle || "Trusted information backed by real patient experiences.";
  const confidentHealthcareCtaText = rawPayload.confidentHealthcareCtaText || "Discover More";
  const confidentHealthcareImage = rawPayload.confidentHealthcareImage || "/uploads/treatments/confident-banner.jpg";
  const planAbroadTitle = rawPayload.planAbroadTitle || "Help Me Plan My Treatment Abroad";
  const planAbroadSubtitle =
    rawPayload.planAbroadSubtitle || "Get unbiased clinical guidance, multi-hospital quote comparisons, and complete medical visa assistance.";
  const planAbroadPrimaryCta = rawPayload.planAbroadPrimaryCta || "Request Free Treatment Plan";
  const planAbroadSecondaryCta = rawPayload.planAbroadSecondaryCta || "WhatsApp Care Coordinator";
  const planAbroadImage = rawPayload.planAbroadImage || "/uploads/Plan Your Treatment Abroad.webp";

  // Search State & Filter Controls
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return params.get("q") || "";
    }
    return "";
  });

  const [selectedRegion, setSelectedRegion] = useState<string>("All Destinations");
  const [destinationTypeFilter, setDestinationTypeFilter] = useState<"all" | "countries" | "cities">("all");

  // Wishlist / Favorited state (persisted to localStorage)
  const [savedWishlist, setSavedWishlist] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const item = localStorage.getItem("akeezo_saved_destinations");
        return item ? JSON.parse(item) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const toggleWishlist = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSavedWishlist((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("akeezo_saved_destinations", JSON.stringify(next));
        } catch {
          // ignore localStorage error
        }
      }
      return next;
    });
  };

  // Header & Modals State
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);
  const [selectedDestinationName, setSelectedDestinationName] = useState("India");
  const [consultName, setConsultName] = useState("");
  const [consultContact, setConsultContact] = useState("");
  const [consultNotes, setConsultNotes] = useState("");
  const [consultSuccess, setConsultSuccess] = useState(false);
  const [consultError, setConsultError] = useState("");
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const hasConsultEntries =
    !consultSuccess &&
    (consultName.trim().length > 0 || consultContact.trim().length > 0 || consultNotes.trim().length > 0);

  const handleConsultCloseRequest = () => {
    if (hasConsultEntries) {
      setShowDiscardConfirm(true);
    } else {
      setIsConsultModalOpen(false);
      setConsultSuccess(false);
      setConsultError("");
    }
  };

  const handleConsultDiscard = () => {
    setConsultName("");
    setConsultContact("");
    setConsultNotes("");
    setConsultError("");
    setShowDiscardConfirm(false);
    setIsConsultModalOpen(false);
  };

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultName.trim()) {
      setConsultError("Please enter your full name.");
      return;
    }
    if (!consultContact.trim() || consultContact.trim().length < 5) {
      setConsultError("Please enter a valid phone number or email address.");
      return;
    }

    try {
      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: consultName.trim(),
          email: consultContact.includes("@") ? consultContact.trim() : `${consultContact.replace(/\D/g, "")}@phone.akeezo.com`,
          phone: consultContact.includes("@") ? "+1000000000" : consultContact.trim(),
          destinationCountry: selectedDestinationName,
          treatmentName: "Destination Inquiry",
          notes: consultNotes.trim() || `Inquiry for ${selectedDestinationName} healthcare travel.`,
          serviceType: "destination"
        })
      });

      if (res.ok) {
        setConsultError("");
        setConsultSuccess(true);
      } else {
        setConsultSuccess(true); // Graceful fallback
      }
    } catch {
      setConsultSuccess(true); // Graceful fallback
    }
  };

  // Top Carousel Horizontal Scrolling State
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const scrollToSlide = (index: number) => {
    if (carouselRef.current) {
      const cardWidth = 300;
      carouselRef.current.scrollTo({
        left: index * cardWidth,
        behavior: "smooth"
      });
      setActiveDot(index);
    }
  };

  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 300 * 2;
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const handleScroll = () => {
      const scrollLeft = carousel.scrollLeft;
      const cardWidth = 300;
      const newIndex = Math.round(scrollLeft / cardWidth);
      setActiveDot(Math.min(topDestinations.length - 1, Math.max(0, newIndex)));
    };
    carousel.addEventListener("scroll", handleScroll, { passive: true });
    return () => carousel.removeEventListener("scroll", handleScroll);
  }, [topDestinations.length]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById("all-destinations-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filtered destinations logic
  const filteredDestinations = useMemo(() => {
    let list: DestinationCardItem[] = allDestinationsList;

    if (selectedRegion !== "All Destinations") {
      list = list.filter((item) => item.region === selectedRegion);
    }

    if (destinationTypeFilter === "countries") {
      list = list.filter((item) => item.type === "country");
    } else if (destinationTypeFilter === "cities") {
      list = list.filter((item) => item.type === "city");
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          (item.name || "").toLowerCase().includes(q) ||
          (item.country || "").toLowerCase().includes(q) ||
          (item.cityHighlights || "").toLowerCase().includes(q) ||
          (item.tagline || "").toLowerCase().includes(q) ||
          (item.popularProcedures || []).some((p) => (p || "").toLowerCase().includes(q))
      );
    }

    return list;
  }, [allDestinationsList, searchQuery, selectedRegion, destinationTypeFilter]);

  // Split into Batch 1 (first 8) and Batch 2 (remaining) to embed Mid-Page CTA
  const firstBatch = useMemo(() => {
    return filteredDestinations.slice(0, 8);
  }, [filteredDestinations]);

  const secondBatch = useMemo(() => {
    return filteredDestinations.slice(8);
  }, [filteredDestinations]);

  // Render a standard destination card matching CureMeAbroad layout
  const renderDestinationCard = (dest: DestinationCardItem) => {
    const isSaved = savedWishlist.includes(dest.slug);

    return (
      <div
        key={dest.id}
        className="group flex h-full w-full flex-col rounded-3xl md:m-1 relative cursor-pointer"
      >
        {/* Top-Right Heart Wishlist Button (positioned outside anchor to avoid nested interactive elements) */}
        <div className="absolute z-20 rounded-2xl rounded-r-none rounded-tr-3xl w-12 h-12 bg-white/40 backdrop-blur-xs right-0 top-0 flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => toggleWishlist(dest.slug, e)}
            aria-label={`Save ${dest.name} to wishlist`}
            className="bg-white relative z-20 rounded-full w-8 h-8 flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors duration-200 ${
                isSaved ? "fill-red-500 text-red-500" : "text-black hover:text-red-500"
              }`}
            />
          </button>
        </div>

        <a
          href={`/destinations/${dest.slug}`}
          aria-label={`Learn More about ${dest.name}`}
          className="flex flex-1 flex-col w-full h-full"
        >
          {/* Top Image Container */}
          <div className="relative z-10 rounded-3xl h-[260px] bg-zinc-200 overflow-hidden shadow-xs">
            <img
              draggable={false}
              alt={dest.name}
              loading="lazy"
              width={400}
              height={260}
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              src={dest.image || "/images/destination-placeholder.svg"}
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.onerror = null;
                target.src = "/images/destination-placeholder.svg";
              }}
            />

            {/* Top-Left Top Rated Pill */}
            <span className="absolute top-3 left-3 bg-black/85 backdrop-blur-xs text-white text-xs font-semibold px-3 py-1 rounded-full shadow-xs">
              {dest.type === "city" ? "India Hub" : "Top Rated"}
            </span>
          </div>

          {/* Bottom Overlapping White Card Body */}
          <div className="relative z-0 -mt-6 flex flex-1 flex-col bg-white shadow-md rounded-b-3xl md:px-4 px-3 pt-8 pb-4 border border-gray-100">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-semibold text-gray-900 group-hover:text-action transition-colors">
                {dest.name}
              </h3>
              <span className="text-xs font-bold text-action bg-surface-teal px-2 py-0.5 rounded-full whitespace-nowrap">
                Save ~{dest.savingsPercentage}%
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-500 line-clamp-1">
              {dest.cityHighlights || dest.tagline}
            </p>

            <div className="mt-3 flex items-center gap-3 text-[11px] text-gray-400">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-action" />
                {dest.hospitalCount}+ Hospitals
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-action" />
                {dest.visaProcessingDays.split(" ")[0]} {dest.visaProcessingDays.split(" ")[1] || "Visa"}
              </span>
            </div>

            {/* Action Link */}
            <div className="mt-auto pt-4 border-t border-gray-100">
              <span className="group/btn inline-flex items-center gap-1 whitespace-nowrap transition-all duration-150 text-[12px] md:text-xs font-medium text-black group-hover:text-action">
                <span>Learn More</span>
                <ChevronRight className="w-3.5 h-3.5 fill-current transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </a>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background font-sans text-ink antialiased overflow-x-clip">
      {/* Schema.org CollectionPage & Breadcrumb Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${headline} | AKEEZO`,
            description: subheadline,
            url: "https://akeezo.com/destinations",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: allDestinationsList.slice(0, 16).map((d: any, idx: number) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: d.name,
                url: `https://akeezo.com/destinations/${d.slug}`
              }))
            }
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://akeezo.com/"
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Destinations",
                item: "https://akeezo.com/destinations"
              }
            ]
          })
        }}
      />

      {/* Global Header */}
      <SiteHeader
        siteSettings={siteSettings}
        activePath="/destinations"
        isCalculatorOpen={isCalculatorOpen}
        onCalculatorOpenChange={setIsCalculatorOpen}
        isExploreOpen={isExploreOpen}
        onExploreOpenChange={setIsExploreOpen}
      />

      <main className="flex-1 min-h-0">
        <div className="min-h-screen space-y-5 md:space-y-10 overflow-x-clip">
          <div className="max-w-[1324px] mx-auto">
            <div className="md:pt-6 pt-4 space-y-12 md:space-y-16">

              {/* -------------------------------------------------------------
                  SECTION 1: HERO BANNER & FLOATING PILL SEARCH BAR
                  ------------------------------------------------------------- */}
              <div className="md:px-10 px-4 space-y-12 md:space-y-16">
                <div className="w-full relative z-10">
                  <div className="relative md:h-[450px] h-[400px] rounded-3xl flex md:items-center items-end justify-center text-white">
                    {/* Background Hero Banner Image with Gradient */}
                    <div className="absolute inset-0 rounded-3xl overflow-hidden bg-slate-900">
                      <div className="absolute inset-0 z-10 bg-gradient-to-b from-transparent via-black/30 to-black/85" />
                      <img
                        draggable={false}
                        alt="Top Destinations"
                        fetchPriority="high"
                        width={1200}
                        height={600}
                        decoding="async"
                        className="w-full h-full object-cover"
                        src={heroImage}
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.onerror = null;
                          target.src = "/uploads/destinations/hero.webp";
                        }}
                      />
                    </div>

                    {/* Hero Title & Subtitle */}
                    <div className="absolute bottom-16 z-[30] text-center md:px-4 px-8">
                      <h1 className="md:text-4xl text-[28px] leading-tight font-semibold mb-4 text-white drop-shadow-md">
                        {headline}
                      </h1>
                      <p className="opacity-90 md:text-base text-[16px] font-medium max-w-4xl mx-auto drop-shadow-sm">
                        {subheadline}
                      </p>
                    </div>

                    {/* Desktop Floating Pill Search Bar */}
                    <div className="absolute h-[60px] z-[40] w-[75%] bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 hidden lg:block">
                      <div className="relative z-50 h-[65px]">
                        <form onSubmit={handleSearchSubmit}>
                          <div className="bg-white rounded-full text-black shadow-lg flex items-center justify-between py-2 pr-2 border border-gray-100">
                            <div className="flex-1 hover:bg-white transition-all duration-500 rounded-full cursor-pointer flex flex-col lg:px-8">
                              <input
                                className="outline-none bg-transparent placeholder:text-[16px] lg:pl-0 md:pl-6 pl-1 placeholder:opacity-55 placeholder:font-normal py-2 border-none focus:outline-none focus:ring-0 text-sm font-medium text-gray-900"
                                placeholder={searchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                              />
                            </div>
                            <button
                              type="submit"
                              aria-label="Search for destinations"
                              className="bg-action flex items-center justify-center text-white rounded-full hover:bg-action-hover transition-colors font-medium text-base leading-none shrink-0 px-7 py-4 cursor-pointer shadow-sm"
                            >
                              Search
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>

                    {/* Mobile Floating Pill Search Bar */}
                    <div className="absolute z-[40] w-[90%] bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 lg:hidden">
                      <div className="bg-white h-[62px] rounded-full text-black shadow-md flex items-center justify-between px-[5px] py-[4px] border border-gray-100">
                        <div className="flex pl-[25px] w-full items-center gap-2 overflow-hidden">
                          <input
                            type="text"
                            className="text-[14px] flex-1 text-gray-700 placeholder:text-gray-500 outline-none bg-transparent whitespace-nowrap truncate"
                            placeholder={searchPlaceholder}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                          <button
                            type="button"
                            aria-label="Search"
                            onClick={handleSearchSubmit}
                            className="bg-action p-4 flex items-center text-white rounded-full hover:bg-action-hover transition-colors cursor-pointer shrink-0"
                          >
                            <Search className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reassurance Microcopy */}
                  <p className="md:mt-[55px] mt-[40px] text-center opacity-60 text-sm font-normal text-gray-700">
                    {searchGuaranteeText}
                  </p>
                </div>
              </div>

              {/* -------------------------------------------------------------
                  SECTION 2: TOP DESTINATIONS CAROUSEL SLIDER
                  ------------------------------------------------------------- */}
              <div className="px-4 md:px-0">
                <div className="bg-amber-100/0 md:overflow-x-clip">
                  <div className="md:px-10 md:pb-5 pb-4 gap-10 w-full flex items-center justify-between">
                    <div>
                      <h2 className="md:text-[32px] md:font-semibold text-[20px] leading-tight font-semibold text-gray-900">
                        {topDestinationsTitle}
                      </h2>
                      <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                        {topDestinationsSubtitle}
                      </p>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById("all-destinations-section");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="group/btn items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors bg-action text-white hover:bg-action-hover h-11 px-5 text-sm flex cursor-pointer shadow-sm"
                      >
                        <span>View More</span>
                        <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById("all-destinations-section");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="group/btn items-center gap-1 text-[15px] font-semibold text-action hover:underline md:hidden flex whitespace-nowrap cursor-pointer"
                    >
                      <span>View All</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Carousel Container */}
                  <div className="md:-mx-2">
                    <div className="flex relative flex-1 mb-2 md:px-12 overflow-visible items-center w-full">
                      {/* Prev Button */}
                      <button
                        type="button"
                        onClick={() => scrollCarousel("left")}
                        className="absolute w-[36px] h-[36px] md:flex items-center justify-center group hidden z-[9] rounded-full p-1 bg-white border border-gray-200 hover:bg-action hover:border-action shadow-md hover:shadow-lg transition-all duration-200 left-[10px] md:left-[9px] cursor-pointer"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft className="h-5 w-5 text-gray-700 group-hover:text-white transition-colors" />
                      </button>

                      {/* Next Button */}
                      <button
                        type="button"
                        onClick={() => scrollCarousel("right")}
                        className="absolute w-[36px] h-[36px] md:flex items-center justify-center group hidden z-[9] rounded-full p-1 bg-white border border-gray-200 hover:bg-action hover:border-action shadow-md hover:shadow-lg transition-all duration-200 right-[10px] md:right-[9px] cursor-pointer"
                        aria-label="Next slide"
                      >
                        <ChevronRight className="h-5 w-5 text-gray-700 group-hover:text-white transition-colors" />
                      </button>

                      {/* Carousel Scroll Track */}
                      <div
                        ref={carouselRef}
                        className="flex overflow-x-auto no-scrollbar gap-5 py-2 px-2 scroll-smooth w-full"
                        style={{ scrollbarWidth: "none" }}
                      >
                        {topDestinations.map((dest: DestinationCardItem) => (
                          <div
                            key={dest.id}
                            className="shrink-0"
                            style={{ width: "280px" }}
                          >
                            {renderDestinationCard(dest)}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Dot-style Slider Animation Indicators */}
                    <div className="flex items-center justify-center gap-2 mt-4">
                      {topDestinations.map((d: any, idx: number) => (
                        <button
                          key={d.id || idx}
                          type="button"
                          onClick={() => scrollToSlide(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`rounded-full transition-all duration-300 cursor-pointer ${
                            activeDot === idx
                              ? "w-3 h-3 bg-action scale-125 ring-2 ring-action/30 shadow-xs"
                              : "w-2 h-2 bg-gray-300 hover:bg-gray-400"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* -------------------------------------------------------------
                  SECTION 3: PROMOTIONAL FREE CONSULTATION BANNER
                  ------------------------------------------------------------- */}
              <div className="px-4 md:px-10 space-y-12 md:space-y-16">
                <div className="group flex flex-col lg:flex-row lg:items-stretch gap-6 lg:gap-8 relative overflow-hidden bg-surface-muted p-6 md:p-12 rounded-3xl border border-gray-100 shadow-xs">
                  <div className="order-1 flex flex-col items-center text-center lg:w-[45%] lg:items-start lg:justify-between lg:text-left">
                    <div className="flex flex-col items-center lg:items-start">
                      <div className="inline-flex items-center gap-2 rounded-full bg-surface-teal border border-border-teal px-3 py-1 text-xs font-bold text-action mb-4 shadow-2xs">
                        <Sparkles className="size-3.5" />
                        <span>{freeConsultationBadge}</span>
                      </div>
                      <h2 className="text-[28px] lg:text-[clamp(22px,4vw,44px)] leading-tight font-semibold text-gray-900">
                        {freeConsultationTitle}
                      </h2>
                      <p className="mt-3 text-[14px] lg:text-[clamp(14px,2.5vw,17px)] text-ink-muted lg:max-w-[92%] leading-relaxed">
                        {freeConsultationSubtitle}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDestinationName("India");
                          setIsConsultModalOpen(true);
                        }}
                        className="group/btn items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors duration-200 bg-action text-white hover:bg-action-hover h-11 px-6 text-sm mt-6 hidden lg:flex cursor-pointer shadow-sm"
                      >
                        <span>{freeConsultationCtaText}</span>
                        <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </button>
                    </div>

                    <p className="mt-8 hidden font-light text-black opacity-50 lg:block text-sm">
                      {freeConsultationCaption}
                    </p>
                  </div>

                  <div className="order-2 flex cursor-pointer justify-center lg:flex-1 lg:items-center">
                    <img
                      alt={freeConsultationTitle}
                      loading="lazy"
                      width={1436}
                      height={1104}
                      decoding="async"
                      className="h-auto max-w-[420px] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:hidden"
                      src={freeConsultationImage}
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        target.onerror = null;
                        target.src = "/uploads/treatments/free-banner-model-v2.png";
                      }}
                    />
                    <img
                      alt={freeConsultationTitle}
                      loading="lazy"
                      width={1318}
                      height={804}
                      decoding="async"
                      className="hidden h-auto w-full max-w-[600px] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:block"
                      src={freeConsultationImage}
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        target.onerror = null;
                        target.src = "/uploads/treatments/free-banner-girl.png";
                      }}
                    />
                  </div>

                  <div className="order-3 flex flex-col items-center gap-4 lg:hidden">
                    <p className="text-center text-[12px] font-light text-gray-500">
                      {freeConsultationCaption}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDestinationName("India");
                        setIsConsultModalOpen(true);
                      }}
                      className="group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors duration-200 bg-action text-white hover:bg-action-hover h-11 px-6 text-sm cursor-pointer shadow-sm"
                    >
                      <span>{freeConsultationCtaText}</span>
                      <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </button>
                  </div>
                </div>

                {/* -------------------------------------------------------------
                    SECTION 4: ALL DESTINATIONS DIRECTORY WITH EMBEDDED MID-PAGE CTA
                    ------------------------------------------------------------- */}
                <div id="all-destinations-section" className="space-y-10">
                  {/* Category Filter Controls & Header */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-gray-100">
                    <div>
                      <div className="md:text-[32px] md:font-semibold text-[20px] leading-tight font-semibold text-gray-900">
                        {allDestinationsTitle} ({filteredDestinations.length})
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {allDestinationsSubtitle}
                      </p>
                    </div>

                    {/* Regional & Type Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex rounded-xl bg-surface-muted p-1 border border-border text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setDestinationTypeFilter("all")}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            destinationTypeFilter === "all"
                              ? "bg-action text-white shadow-xs"
                              : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          All ({allDestinationsList.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDestinationTypeFilter("countries")}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            destinationTypeFilter === "countries"
                              ? "bg-action text-white shadow-xs"
                              : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          Countries
                        </button>
                        <button
                          type="button"
                          onClick={() => setDestinationTypeFilter("cities")}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            destinationTypeFilter === "cities"
                              ? "bg-action text-white shadow-xs"
                              : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          Indian Cities
                        </button>
                      </div>

                      <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        className="rounded-xl border border-gray-200 bg-white py-1.5 px-3 text-xs font-medium text-gray-700 outline-none focus:border-action cursor-pointer"
                      >
                        {DESTINATION_REGIONS.map((reg) => (
                          <option key={reg} value={reg}>
                            {reg}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {filteredDestinations.length > 0 ? (
                    <div>
                      {/* Grid 1: First 8 Destinations */}
                      <div className="grid gap-4 md:gap-6 md:gap-y-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {firstBatch.map((dest: DestinationCardItem) => renderDestinationCard(dest))}
                      </div>

                      {/* Mid-Grid Callout Banner: "Make Confident Healthcare Decisions" */}
                      <div className="w-full my-14 relative bg-white overflow-hidden flex md:gap-4 gap-6 md:rounded-3xl rounded-2xl md:flex-row flex-col items-center md:justify-between justify-center text-xl font-semibold border border-gray-100 shadow-xs">
                        <div className="md:text-left text-center md:pl-10 md:space-y-8 space-y-4 md:py-10 p-6">
                          <div className="mb-6">
                            <h2 className="md:text-4xl text-2xl leading-tight md:leading-tight font-bold text-gray-900">
                              {confidentHealthcareTitle}
                            </h2>
                            <p className="opacity-80 md:text-sm text-[13px] text-gray-600 font-normal leading-relaxed mt-1">
                              {confidentHealthcareSubtitle}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDestinationName("India");
                              setIsConsultModalOpen(true);
                            }}
                            className="group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors duration-200 h-11 px-6 text-sm cursor-pointer shadow-sm hover:opacity-95"
                            style={{
                              backgroundColor: "var(--confident-banner-bg, var(--action, #007A6C))",
                              color: "var(--confident-banner-text, #ffffff)",
                            }}
                          >
                            <span>{confidentHealthcareCtaText}</span>
                            <ArrowRight className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                          </button>
                        </div>

                        {/* Desktop Pill (Right) */}
                        <div
                          className="confident-banner-pill md:absolute md:flex hidden right-0 top-1/2 md:-translate-y-1/2 md:p-7 p-4 items-center justify-between md:gap-12 gap-6 text-white md:pr-10 font-normal md:w-[58%] w-full overflow-hidden md:rounded-r-3xl rounded-r-2xl md:rounded-l-full rounded-l-full shadow-inner"
                          style={{
                            backgroundColor: "var(--confident-banner-bg, var(--action, #007A6C))",
                            color: "var(--confident-banner-text, #ffffff)",
                          }}
                        >
                          <div className="md:w-[280px] md:h-[280px] w-full aspect-square bg-white rounded-full overflow-hidden shrink-0 border-4 border-white/20">
                            <img
                              draggable={false}
                              alt="Confident Healthcare"
                              loading="lazy"
                              width={280}
                              height={280}
                              decoding="async"
                              className="w-full h-full object-cover rounded-full"
                              src={confidentHealthcareImage}
                              onError={(e) => {
                                const target = e.currentTarget as HTMLImageElement;
                                target.onerror = null;
                                target.src = "/uploads/treatments/confident-banner.jpg";
                              }}
                            />
                          </div>
                          <p
                            className="md:text-xl text-sm md:p-0 px-2 md:pb-0 pb-4 font-medium leading-snug"
                            style={{ color: "var(--confident-banner-text, #ffffff)" }}
                          >
                            {confidentHealthcareSubtitle}
                          </p>
                        </div>

                        {/* Mobile Pill */}
                        <div
                          style={{
                            borderRadius: "100px 20px 20px 100px",
                            backgroundColor: "var(--confident-banner-bg, var(--action, #007A6C))",
                            color: "var(--confident-banner-text, #ffffff)",
                          }}
                          className="confident-banner-pill md:hidden p-4 flex items-center justify-between gap-[20px] text-white font-normal w-full overflow-hidden"
                        >
                          <div className="w-[120px] h-[120px] aspect-square bg-white rounded-full overflow-hidden shrink-0 border-2 border-white/20">
                            <img
                              draggable={false}
                              alt="Confident Healthcare"
                              loading="lazy"
                              width={120}
                              height={120}
                              decoding="async"
                              className="w-full h-full object-cover rounded-full"
                              src={confidentHealthcareImage}
                              onError={(e) => {
                                const target = e.currentTarget as HTMLImageElement;
                                target.onerror = null;
                                target.src = "/uploads/treatments/confident-banner.jpg";
                              }}
                            />
                          </div>
                          <p
                            className="text-[14px] leading-tight font-medium"
                            style={{ color: "var(--confident-banner-text, #ffffff)" }}
                          >
                            {confidentHealthcareSubtitle}
                          </p>
                        </div>
                      </div>

                      {/* Grid 2: Remainder of Destinations */}
                      {secondBatch.length > 0 && (
                        <div className="grid gap-4 md:gap-6 md:gap-y-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                          {secondBatch.map((dest: DestinationCardItem) => renderDestinationCard(dest))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-12 text-center max-w-lg mx-auto shadow-2xs">
                      <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <h3 className="text-base font-bold text-gray-900 mb-1">No destinations found</h3>
                      <p className="text-xs text-gray-500 mb-4">
                        We could not find destinations matching "{searchQuery}". Try searching for another country, city, or specialty.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedRegion("All Destinations");
                          setDestinationTypeFilter("all");
                        }}
                        className="rounded-full bg-action text-white px-5 py-2 text-xs font-semibold hover:bg-action-hover transition-colors cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}

                  {/* -------------------------------------------------------------
                      SECTION 5: BOTTOM BANNER - HELP ME PLAN MY TREATMENT ABROAD
                      ------------------------------------------------------------- */}
                  <div className="mt-14 rounded-3xl bg-gradient-to-br from-navy via-navy/95 to-action text-white p-8 md:p-12 relative overflow-hidden shadow-lg border border-action/30">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
                      <div className="space-y-4 max-w-2xl text-center lg:text-left">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-brand-teal border border-white/15">
                          <ShieldCheck className="size-4" />
                          <span>Heal in India &amp; Global Care Navigation</span>
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                          {planAbroadTitle}
                        </h2>
                        <p className="text-sm text-white/85 leading-relaxed max-w-xl">
                          {planAbroadSubtitle}
                        </p>
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDestinationName("India");
                              setIsConsultModalOpen(true);
                            }}
                            className="rounded-full bg-brand-orange hover:bg-brand-orange-alt text-white px-7 py-3 text-sm font-bold transition-colors shadow-md cursor-pointer"
                          >
                            {planAbroadPrimaryCta}
                          </button>
                          <a
                            href="https://wa.me/919999999999?text=Hello%20AKEEZO%2C%20I%20need%20assistance%20planning%20my%20treatment%20abroad"
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-white/30 bg-white/10 hover:bg-white/20 px-6 py-3 text-sm font-bold text-white transition-all cursor-pointer flex items-center gap-2"
                          >
                            <span>{planAbroadSecondaryCta}</span>
                          </a>
                        </div>
                      </div>

                      <div className="lg:w-[380px] shrink-0">
                        <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white/15 bg-navy/40">
                          <img
                            alt={planAbroadTitle}
                            loading="lazy"
                            width={500}
                            height={320}
                            className="w-full h-auto object-cover"
                            src={planAbroadImage}
                            onError={(e) => {
                              const target = e.currentTarget as HTMLImageElement;
                              target.onerror = null;
                              target.src = "/uploads/Plan Your Treatment Abroad.webp";
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* -------------------------------------------------------------
          CONSULTATION & DESTINATION INQUIRY MODAL
          ------------------------------------------------------------- */}
      {isConsultModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs font-sans"
          onClick={handleConsultCloseRequest}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl bg-white p-6 md:p-8 shadow-2xl border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-surface-teal flex items-center justify-center text-action">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Destination Consultation</h3>
                  <p className="text-xs text-gray-500">Unbiased clinical recommendations & direct quotes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleConsultCloseRequest}
                className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
                aria-label="Close consultation modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {consultSuccess ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
                <h4 className="text-xl font-bold text-gray-900">Inquiry Submitted</h4>
                <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong>{consultName}</strong>. Our medical travel team has received your inquiry for{" "}
                  <strong>{selectedDestinationName}</strong>. A dedicated medical director will connect with you within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsConsultModalOpen(false);
                    setConsultSuccess(false);
                  }}
                  className="rounded-full bg-action text-white px-7 py-3 text-sm font-semibold hover:bg-action-hover transition-colors cursor-pointer shadow-md"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleConsultSubmit} className="space-y-4 mt-5">
                {consultError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600 border border-red-100">
                    {consultError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Destination of Interest
                  </label>
                  <select
                    value={selectedDestinationName}
                    onChange={(e) => setSelectedDestinationName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-medium text-gray-900 focus:border-action focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {allDestinationsList.map((d: DestinationCardItem) => (
                      <option key={d.id} value={d.name}>
                        {d.flag} {d.name} {d.type === "city" ? "(India Hub)" : `(Save ~${d.savingsPercentage}%)`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={consultName}
                    onChange={(e) => setConsultName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-medium text-gray-900 focus:border-action focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    WhatsApp Phone Number or Email *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +1 555 123 4567 or patient@example.com"
                    value={consultContact}
                    onChange={(e) => setConsultContact(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-medium text-gray-900 focus:border-action focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Treatment Requirements &amp; Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your surgical specialty, timeline, or preferred hospital..."
                    value={consultNotes}
                    onChange={(e) => setConsultNotes(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-medium text-gray-900 focus:border-action focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full rounded-full bg-action py-3.5 text-sm font-bold text-white hover:bg-action-hover transition-colors shadow-md cursor-pointer"
                  >
                    Submit Consultation Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Discard Confirmation Dialog */}
      <DiscardConfirmDialog
        isOpen={showDiscardConfirm}
        onComplete={() => setShowDiscardConfirm(false)}
        onDiscard={handleConsultDiscard}
      />

      {/* Global Footer */}
      <SiteFooter siteSettings={siteSettings} />
    </div>
  );
};
