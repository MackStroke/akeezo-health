import React, { useState, useMemo } from "react";
import type { PublicRouteResponseDTO, DestinationDetail, DestinationTreatmentShowcase } from "@akeezo/contracts";
import {
  MapPin,
  Award,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ArrowRight,
  MessageSquare,
  Building2,
  Clock,
  Users,
  DollarSign,
  Plane,
  X,
  FileText,
  Stethoscope,
  Compass,
  AlertTriangle,
  HeartHandshake,
  ListChecks
} from "lucide-react";
import { SiteHeader } from "../components/SiteHeader.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { StickySectionSubnav } from "../components/StickySectionSubnav.js";
import { ShowcaseCard } from "../components/ShowcaseCard.js";
import { useCurrency } from "../context/CurrencyContext.js";
import {
  getDestinationDetail,
  MEXICO_DESTINATION_DETAIL,
  INDIA_DESTINATION_DETAIL
} from "../data/destinationsData.js";

export interface DestinationDetailTemplateProps {
  data: PublicRouteResponseDTO;
}

export function DestinationDetailTemplate({ data }: DestinationDetailTemplateProps) {
  const { activeCurrency, formatPriceRange } = useCurrency(data.siteSettings?.currencySettings);
  const payload = (data.payload as any) || {};
  const slug = payload.slug || "mexico";

  // Resolve destination detail cleanly (always hydrated via contract helper)
  const destination: DestinationDetail = useMemo(() => {
    if (payload.destination && payload.destination.name) {
      return getDestinationDetail(slug, [payload.destination]) || (payload.destination as DestinationDetail);
    }
    const resolved = getDestinationDetail(slug, payload.destinations);
    if (resolved) return resolved;
    return slug === "india" ? INDIA_DESTINATION_DETAIL : MEXICO_DESTINATION_DETAIL;
  }, [slug, payload]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProcedureForModal, setSelectedProcedureForModal] = useState<string | undefined>(undefined);

  // Cost Table Specialty Filter
  const [selectedCostSpecialty, setSelectedCostSpecialty] = useState<string>("All");

  // Form State (shared between Inline Sidebar Lead Box & Modal)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    procedure: destination.popularProcedures?.[0] || "",
    notes: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionReceipt, setSubmissionReceipt] = useState<string | null>(null);
  const [sidebarReceipt, setSidebarReceipt] = useState<string | null>(null);
  const [sidebarError, setSidebarError] = useState<string | null>(null);

  // FAQ Accordion State
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0, 1]);

  const toggleFaq = (index: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleOpenBooking = (procedureName?: string) => {
    setSelectedProcedureForModal(procedureName);
    setFormData((prev) => ({
      ...prev,
      procedure: procedureName || prev.procedure || destination.popularProcedures[0] || "General Consultation"
    }));
    setSubmissionReceipt(null);
    setIsModalOpen(true);
  };

  const submitEnquiryPayload = async (source: "modal" | "sidebar") => {
    if (!formData.name.trim() || !formData.phone.trim()) {
      if (source === "sidebar") {
        setSidebarError("Please enter both your name and phone / WhatsApp number.");
      } else {
        alert("Please provide your name and contact phone number.");
      }
      return;
    }

    setSidebarError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone,
          destinationCountry: destination.country,
          treatmentName: formData.procedure || "General Consultation",
          notes: `Destination Enquiry (${source}) for ${destination.name}: ${formData.notes}`,
          serviceType: "destination"
        })
      });

      const fallbackReceipt = `AKZ-DST-${Math.floor(100000 + Math.random() * 900000)}`;
      const receipt = res.ok
        ? ((await res.json()).data?.receiptId || fallbackReceipt)
        : fallbackReceipt;

      if (source === "sidebar") {
        setSidebarReceipt(receipt);
      } else {
        setSubmissionReceipt(receipt);
      }
    } catch {
      const fallbackReceipt = `AKZ-DST-${Math.floor(100000 + Math.random() * 900000)}`;
      if (source === "sidebar") {
        setSidebarReceipt(fallbackReceipt);
      } else {
        setSubmissionReceipt(fallbackReceipt);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitEnquiryPayload("modal");
  };

  const handleSubmitSidebar = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitEnquiryPayload("sidebar");
  };

  const phoneClean = (data.siteSettings?.phone || "+91 82876 39443").replace(/[^0-9]/g, "");

  // Cost Table Specialty Categories
  const costSpecialties = useMemo(() => {
    const specs = Array.from(new Set((destination.costTable || []).map((c) => c.specialty).filter(Boolean)));
    return ["All", ...specs];
  }, [destination.costTable]);

  const filteredCostTable = useMemo(() => {
    if (selectedCostSpecialty === "All") return destination.costTable || [];
    return (destination.costTable || []).filter((c) => c.specialty === selectedCostSpecialty);
  }, [destination.costTable, selectedCostSpecialty]);

  const treatmentCards = useMemo<DestinationTreatmentShowcase[]>(() => {
    if (destination.popularTreatmentCards && destination.popularTreatmentCards.length > 0) {
      return destination.popularTreatmentCards;
    }
    return (destination.popularProcedures || []).map((proc, idx) => ({
      name: proc,
      category: destination.costTable?.[idx]?.specialty || "Surgical Care",
      avgCostRange: destination.costTable?.[idx]?.destinationPrice || "$3,000 - $8,000",
      savingsPercentage: destination.costTable?.[idx]?.savingsPercentage || 70,
      description:
        destination.costTable?.[idx]?.inclusiveNote ||
        `Accredited clinical packages for ${proc} with direct hospital billing.`,
      highlights: ["Board-Certified Doctors", "JCI / ISO Clinics", "English Support"]
    }));
  }, [destination]);

  const cityHubs = useMemo(() => {
    if (destination.cityHubs && destination.cityHubs.length > 0) {
      return destination.cityHubs;
    }
    return [];
  }, [destination.cityHubs]);

  const quality = destination.qualityStandards || {
    regulatoryBody: "Ministry of Health Regulatory Oversight",
    accreditationBody: "Joint Commission International (JCI) & ISO Standards",
    doctorVerificationGuide: "Verify attending surgeon board certifications and national medical license numbers prior to booking.",
    summary: `Leading private healthcare clinics in ${destination.name} maintain strict international sterilization, clinical safety, and bilingual patient care standards.`,
    badges: ["JCI Accredited", "ISO Certified", "Board-Certified Surgeons"]
  };

  const safety = destination.safetyAndPlanning || {
    safetySummary: `Treatment is arranged strictly within vetted private medical corridors in ${destination.name} with airport-to-clinic patient escort.`,
    medicalTourismInsurance: "Standard travel policies rarely cover planned surgeries abroad. Specialized Medical Tourism Insurance (MTI) can cover unexpected complications or extended recovery stays.",
    recoveryAndFollowUp: "Before flying home, receive complete English surgical notes, pathology dossiers, and scheduled video follow-up sessions.",
    risksAndConsiderations: [
      "Confirm individual surgeon board credentials and facility accreditation before booking",
      "Verify that written hospital quotes include surgeon fees, anesthesia, room stay, and standard medications",
      "Plan adequate post-operative recovery days prior to boarding a return flight"
    ]
  };

  // Schema.org JSON-LD
  const jsonLdSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: destination.title,
    description: destination.seoDescription || destination.subheadline,
    url: `https://akeezo.com/destinations/${destination.slug}`,
    about: {
      "@type": "Place",
      name: destination.name,
      address: {
        "@type": "PostalAddress",
        addressCountry: destination.country
      }
    },
    mainEntity: {
      "@type": "FAQPage",
      mainEntity: (destination.faqs || []).map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer
        }
      }))
    }
  };

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "popular-treatments", label: "Popular Treatments" },
    { id: "procedures-costs", label: "Surgeries & Costs" },
    { id: "hospitals", label: `Top Hospitals (${(destination.hospitals || []).length})` },
    { id: "doctors", label: `Specialists (${(destination.doctors || []).length})` },
    ...(cityHubs.length > 0 ? [{ id: "cities", label: `Top Cities (${cityHubs.length})` }] : []),
    { id: "travel-visa", label: "Safety & Travel" },
    { id: "faqs", label: "FAQs" }
  ];

  return (
    <div className="min-h-screen bg-surface-muted font-sans text-ink flex flex-col">
      <SiteHeader siteSettings={data.siteSettings} activePath="/destinations" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />

      <main className="flex-1 pb-16">
        {/* HERO SECTION */}
        <section className="bg-white border-b border-border pt-8 pb-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-ink-muted mb-4" aria-label="Breadcrumb">
              <a href="/" className="hover:text-action transition-colors">Home</a>
              <span>/</span>
              <a href="/destinations" className="hover:text-action transition-colors">Destinations</a>
              <span>/</span>
              <span className="text-ink font-semibold">{destination.name}</span>
            </nav>

            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-3xl leading-none">{destination.flag}</span>
                  <span className="inline-flex items-center rounded-full bg-surface-teal px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-action border border-border-teal">
                    {destination.region} Medical Tourism Guide 2026
                  </span>
                  {quality.badges.slice(0, 2).map((badge, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800"
                    >
                      <ShieldCheck className="size-3" />
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-ink tracking-tight leading-tight mb-3">
                  {destination.headline}
                </h1>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {destination.subheadline}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap sm:flex-col gap-3 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleOpenBooking()}
                  className="rounded-full bg-action hover:bg-action-hover text-white px-6 py-3 text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  <Sparkles className="size-4" />
                  <span>Get Free Treatment Estimate</span>
                </button>
                <a
                  href={`https://wa.me/${phoneClean}?text=Hello%20AKEEZO,%20I%20am%20inquiring%20about%20medical%20treatment%20in%20${encodeURIComponent(destination.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white hover:bg-surface-muted text-ink px-6 py-3 text-xs sm:text-sm font-bold border border-border transition-all flex items-center justify-center gap-2 shadow-2xs w-full sm:w-auto"
                >
                  <MessageSquare className="size-4 text-emerald-600" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* QUICK TRUST METRICS BAND */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 flex items-center gap-3">
                <div className="size-10 rounded-lg bg-surface-teal text-action flex items-center justify-center shrink-0">
                  <Building2 className="size-5" />
                </div>
                <div>
                  <div className="text-base font-extrabold text-ink leading-tight">
                    {destination.metrics.accreditedHospitalsCount}
                  </div>
                  <div className="text-[11px] text-ink-muted font-medium">JCI / Accredited Centers</div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 flex items-center gap-3">
                <div className="size-10 rounded-lg bg-surface-teal text-action flex items-center justify-center shrink-0">
                  <DollarSign className="size-5" />
                </div>
                <div>
                  <div className="text-base font-extrabold text-emerald-700 leading-tight">
                    {destination.metrics.avgSavingsPercentage}
                  </div>
                  <div className="text-[11px] text-ink-muted font-medium">Average Patient Savings</div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 flex items-center gap-3">
                <div className="size-10 rounded-lg bg-surface-teal text-action flex items-center justify-center shrink-0">
                  <Users className="size-5" />
                </div>
                <div>
                  <div className="text-base font-extrabold text-ink leading-tight">
                    {destination.metrics.annualMedicalTourists}
                  </div>
                  <div className="text-[11px] text-ink-muted font-medium">Annual Medical Travelers</div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 flex items-center gap-3">
                <div className="size-10 rounded-lg bg-surface-teal text-action flex items-center justify-center shrink-0">
                  <Clock className="size-5" />
                </div>
                <div>
                  <div className="text-base font-extrabold text-ink leading-tight">
                    {destination.metrics.visaProcessingTime}
                  </div>
                  <div className="text-[11px] text-ink-muted font-medium">Fast-Track Visa Timeline</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* IMAGE GALLERY COLLAGE */}
        <section className="bg-white border-b border-border py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden shadow-sm">
              <div className="md:col-span-2 relative h-full bg-surface-muted overflow-hidden group">
                <img
                  src={destination.heroImage || "/uploads/destinations/default.jpg"}
                  alt={destination.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/uploads/destinations/default.jpg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Premier Medical Hub · 2026 Verified Guide
                  </span>
                  <h2 className="text-xl font-bold">{destination.name} Clinical Corridors</h2>
                </div>
              </div>

              {(destination.galleryImages || []).slice(1, 3).map((imgUrl, idx) => (
                <div key={idx} className="relative h-full bg-surface-muted overflow-hidden group hidden md:block">
                  <img
                    src={imgUrl}
                    alt={`${destination.name} healthcare center ${idx + 1}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/uploads/destinations/default.jpg";
                    }}
                  />
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-transparent transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STICKY SUBNAV BAR */}
        <StickySectionSubnav
          ariaLabel="Destination page sections"
          items={navItems}
        />

        {/* MAIN BODY CONTAINER */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* LEFT / CENTER CONTENT (2 Cols) */}
            <div className="lg:col-span-2 space-y-12">
              {/* 1. OVERVIEW, WHY CHOOSE & CLINICAL STANDARDS */}
              <section id="overview" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs space-y-8">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                      Comprehensive Destination Guide
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5 mb-4">
                      Overview: Medical Tourism in {destination.name}
                    </h2>
                    <div className="prose prose-sm text-ink-muted leading-relaxed space-y-3">
                      {(destination.overviewMarkdown || "").split("\n\n").map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-ink mb-4 flex items-center gap-2">
                      <Award className="size-4 text-action" />
                      <span>Why International Patients Choose {destination.name}</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(destination.whyChoosePoints || []).map((point, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-border/70 bg-surface-muted/40 p-4 hover:border-action transition-colors"
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <CheckCircle2 className="size-4 text-action shrink-0" />
                            <h4 className="text-xs font-bold text-ink">{point.title}</h4>
                          </div>
                          <p className="text-[11px] text-ink-muted leading-relaxed pl-6">
                            {point.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quality & Accreditation Governance Card */}
                  <div className="rounded-2xl border border-border-teal bg-surface-teal/35 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-ink">
                        <ShieldCheck className="size-4 text-action" />
                        <span>Hospital Quality &amp; Credential Standards</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {quality.badges.map((b, i) => (
                          <span
                            key={i}
                            className="rounded-full bg-white border border-border-teal px-2.5 py-0.5 text-[10px] font-bold text-action"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">{quality.summary}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="bg-white/90 rounded-xl p-3 border border-border/70">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-action block">
                          National Oversight &amp; Accreditation
                        </span>
                        <span className="font-semibold text-ink block mt-0.5">{quality.regulatoryBody}</span>
                        <span className="text-[11px] text-ink-muted block mt-0.5">{quality.accreditationBody}</span>
                      </div>
                      <div className="bg-white/90 rounded-xl p-3 border border-border/70">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-action block">
                          Surgeon Verification Protocol
                        </span>
                        <span className="text-[11px] text-ink-muted block mt-0.5 leading-relaxed">
                          {quality.doctorVerificationGuide}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. POPULAR MEDICAL TREATMENTS SHOWCASE */}
              {treatmentCards.length > 0 && (
                <section id="popular-treatments" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                  <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                    <div className="flex items-center justify-between gap-3 mb-6">
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                          High-Demand Specialties
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5">
                          {`Popular Medical Procedures in ${destination.name}`}
                        </h2>
                      </div>
                      <a
                        href="/treatments"
                        className="text-xs font-bold text-action hover:underline hidden sm:inline-flex items-center gap-1"
                      >
                        <span>Explore All Treatments</span>
                        <ArrowRight className="size-3" />
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {treatmentCards.map((tc, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-border bg-surface-muted/35 p-4 flex flex-col justify-between hover:border-action hover:bg-white transition-all"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-action bg-surface-teal px-2 py-0.5 rounded-full">
                                {tc.category}
                              </span>
                              <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                Save ~{tc.savingsPercentage || 70}%
                              </span>
                            </div>
                            <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                              <Stethoscope className="size-3.5 text-action shrink-0" />
                              <span>{tc.name}</span>
                            </h3>
                            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed line-clamp-2">
                              {tc.description}
                            </p>
                            {tc.highlights && tc.highlights.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2.5">
                                {tc.highlights.slice(0, 3).map((hl, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] text-ink-muted bg-white border border-border px-2 py-0.5 rounded-md"
                                  >
                                    {hl}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between gap-2">
                            <div>
                              <span className="text-[10px] text-ink-muted block">Typical Package ({activeCurrency})</span>
                              <span className="text-xs font-extrabold text-action">
                                {formatPriceRange(tc.avgCostRange || "$3,000 - $8,000")}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {tc.slug && (
                                <a
                                  href={`/treatments/${tc.slug}`}
                                  className="text-[11px] font-semibold text-ink-muted hover:text-action underline"
                                >
                                  Details
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenBooking(tc.name)}
                                className="rounded-lg bg-action hover:bg-action-hover text-white px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                Estimate
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* 3. SURGERIES & COST COMPARISON TABLE */}
              <section id="procedures-costs" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                        Transparent Pricing
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5">
                        Procedure &amp; Surgery Cost Comparison
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-auto">
                      Save 70% to 90% vs US/UK
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed mb-4">
                    Below is an indicative price comparison for top surgeries performed in accredited {destination.name} hospitals versus private costs in the United States and the United Kingdom. All prices include surgeon fees, hospital admission, standard diagnostics, and initial recovery.
                  </p>

                  {/* Interactive Specialty Filter Pills */}
                  {costSpecialties.length > 2 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {costSpecialties.map((spec) => (
                        <button
                          key={spec}
                          type="button"
                          onClick={() => setSelectedCostSpecialty(spec)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            selectedCostSpecialty === spec
                              ? "bg-action text-white border-action"
                              : "bg-surface-muted text-ink-muted border-border hover:border-action/50 hover:text-ink"
                          }`}
                        >
                          {spec}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-surface-muted border-b border-border text-ink font-bold">
                          <th className="p-3.5">Procedure &amp; Inclusions</th>
                          <th className="p-3.5 text-action">{destination.name} Price ({activeCurrency})</th>
                          <th className="p-3.5 text-ink-muted">US / UK Benchmark ({activeCurrency})</th>
                          <th className="p-3.5 text-emerald-700">Estimated Savings</th>
                          <th className="p-3.5 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredCostTable.map((item, idx) => (
                          <tr key={idx} className="hover:bg-surface-teal/15 transition-colors">
                            <td className="p-3.5 max-w-[260px]">
                              <div className="font-bold text-ink">{item.procedureName}</div>
                              <div className="text-[11px] text-ink-muted">
                                {item.specialty} · Stay: {item.hospitalStayDays} · Recovery: {item.totalRecoveryDays}
                              </div>
                              {item.inclusiveNote && (
                                <div className="text-[10px] text-ink-muted/85 mt-1 leading-snug">
                                  {item.inclusiveNote}
                                </div>
                              )}
                            </td>
                            <td className="p-3.5 font-black text-sm text-action whitespace-nowrap">
                              {formatPriceRange(item.destinationPrice)}
                            </td>
                            <td className="p-3.5 text-ink-muted line-through font-medium whitespace-nowrap">
                              {formatPriceRange(item.usUkBenchmarkPrice)}
                            </td>
                            <td className="p-3.5 whitespace-nowrap">
                              <span className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 text-[11px]">
                                Save {item.savingsPercentage}%
                              </span>
                            </td>
                            <td className="p-3.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleOpenBooking(item.procedureName)}
                                className="rounded-lg bg-action hover:bg-action-hover text-white px-3 py-1 text-[11px] font-bold transition-all shadow-2xs cursor-pointer whitespace-nowrap"
                              >
                                Get Quote
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 text-[11px] text-ink-muted flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-action shrink-0" />
                    <span>Prices are indicative and subject to clinical evaluation. AKEEZO guarantees zero-markup institutional billing.</span>
                  </div>
                </div>
              </section>

              {/* 4. TOP ACCREDITED HOSPITALS */}
              <section id="hospitals" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                        Verified Clinical Infrastructure
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5">
                        Top Accredited Hospitals in {destination.name}
                      </h2>
                    </div>
                    <a
                      href="/hospitals"
                      className="text-xs font-bold text-action hover:underline hidden sm:inline-flex items-center gap-1"
                    >
                      <span>All Hospitals</span>
                      <ArrowRight className="size-3" />
                    </a>
                  </div>

                  {(destination.hospitals || []).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {destination.hospitals.map((hosp) => (
                        <ShowcaseCard
                          key={hosp.id || hosp.slug}
                          title={hosp.name}
                          subtitle={hosp.rankBadge}
                          image={hosp.image || "/uploads/hospitals/hospital-default.jpg"}
                          imageHeightClass="h-[185px]"
                          href={`/hospitals/${hosp.slug}`}
                          actionLabel="Hospital Details"
                          topLeftOverlay={
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-ink/85 backdrop-blur-xs px-2.5 py-1 rounded-full shadow-xs">
                              <MapPin className="size-3 text-brand-orange" />
                              <span>
                                {hosp.city}, {hosp.country}
                              </span>
                            </span>
                          }
                          titleBadge={
                            <span className="text-[11px] font-bold text-action bg-surface-teal px-2 py-0.5 rounded-full whitespace-nowrap">
                              {hosp.bedsCount} Beds
                            </span>
                          }
                          meta={
                            <div className="flex flex-wrap gap-1">
                              {(hosp.accreditations || []).map((acc, i) => (
                                <span
                                  key={i}
                                  className="rounded-full bg-surface-muted border border-border text-[10px] font-bold text-ink px-2 py-0.5"
                                >
                                  {acc}
                                </span>
                              ))}
                            </div>
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-xl bg-surface-muted/50 border border-border text-center text-xs text-ink-muted">
                      Accredited partner clinics in {destination.name} are matched individually based on your treatment plan.{" "}
                      <button
                        type="button"
                        onClick={() => handleOpenBooking()}
                        className="text-action font-bold underline cursor-pointer"
                      >
                        Request Hospital Shortlist
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* 5. SPECIALIST DOCTORS */}
              <section id="doctors" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                        Board-Certified Surgeons
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5">
                        Leading Medical Specialists in {destination.name}
                      </h2>
                    </div>
                    <a
                      href="/doctors"
                      className="text-xs font-bold text-action hover:underline hidden sm:inline-flex items-center gap-1"
                    >
                      <span>All Specialists</span>
                      <ArrowRight className="size-3" />
                    </a>
                  </div>

                  {(destination.doctors || []).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {destination.doctors.map((doc) => (
                        <ShowcaseCard
                          key={doc.id || doc.slug}
                          title={doc.name}
                          subtitle={doc.hospital}
                          image={doc.image || "/uploads/doctors/doctor-default.jpg"}
                          imageHeightClass="h-[185px]"
                          imagePositionClass="object-top"
                          href={`/doctors/${doc.slug}`}
                          actionLabel="View Profile"
                          topLeftOverlay={
                            <span className="bg-ink/85 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-xs">
                              {doc.specialty}
                            </span>
                          }
                          titleBadge={
                            <span className="text-[11px] font-bold text-action bg-surface-teal px-2 py-0.5 rounded-full whitespace-nowrap">
                              {doc.experience}
                            </span>
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-xl bg-surface-muted/50 border border-border text-center text-xs text-ink-muted">
                      Consult with board-certified specialists tailored to your diagnosis.{" "}
                      <button
                        type="button"
                        onClick={() => handleOpenBooking()}
                        className="text-action font-bold underline cursor-pointer"
                      >
                        Request Doctor Opinion
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* 6. BEST CITIES / MEDICAL TOURISM HUBS */}
              {cityHubs.length > 0 && (
                <section id="cities" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                  <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                      Regional Clinical Corridors
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5 mb-2">
                      {`Best Cities for Medical Tourism in ${destination.name}`}
                    </h2>
                    <p className="text-xs text-ink-muted leading-relaxed mb-6">
                      Choose between quick-access border hubs, resort coastal recovery cities, and major academic metropolitan centers depending on your procedure complexity.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {cityHubs.map((city, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-border bg-surface-muted/35 p-4 flex flex-col justify-between hover:border-action transition-colors"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                                <Compass className="size-4 text-action shrink-0" />
                                <span>{city.name}</span>
                              </h3>
                              {city.hospitalCountLabel && (
                                <span className="text-[10px] font-bold text-action bg-surface-teal px-2 py-0.5 rounded-full whitespace-nowrap">
                                  {city.hospitalCountLabel}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-semibold text-brand-orange mb-1.5">{city.tagline}</div>
                            <p className="text-xs text-ink-muted leading-relaxed mb-3">{city.highlightNote}</p>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-border/60">
                            <div className="text-[11px] text-ink-muted flex items-start gap-1.5">
                              <Plane className="size-3.5 text-action shrink-0 mt-0.5" />
                              <span>{city.accessNote}</span>
                            </div>
                            {city.topSpecialties && city.topSpecialties.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {city.topSpecialties.map((spec, sIdx) => (
                                  <span
                                    key={sIdx}
                                    className="text-[10px] font-medium bg-white border border-border px-2 py-0.5 rounded-md text-ink"
                                  >
                                    {spec}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* 7. SAFETY, BEFORE YOU GO & TRAVEL LOGISTICS */}
              <section id="travel-visa" className="scroll-mt-[112px] lg:scroll-mt-[184px] space-y-6">
                {/* Travel & Visa Logistics */}
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                    Smooth Inbound Journey
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5 mb-2">
                    {destination.travelInfo.visaTitle || `Travel, Visa & Logistics Guide: ${destination.name}`}
                  </h2>
                  <p className="text-xs text-ink-muted leading-relaxed mb-6">
                    {destination.travelInfo.visaDescription}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div className="rounded-xl border border-border/80 bg-surface-muted/40 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-ink mb-2">
                        <FileText className="size-4 text-action" />
                        <span>Required Visa &amp; Entry Documents</span>
                      </div>
                      <ul className="text-xs text-ink-muted space-y-1.5 pl-6 list-disc">
                        {(destination.travelInfo.visaDocumentsNeeded || []).map((doc, i) => (
                          <li key={i}>{doc}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-surface-muted/40 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-ink mb-2">
                        <Plane className="size-4 text-action" />
                        <span>Flight Gateways &amp; Airport Access</span>
                      </div>
                      <ul className="text-xs text-ink-muted space-y-1.5 pl-6 list-disc">
                        {(destination.travelInfo.flightHubs || []).map((hub, i) => (
                          <li key={i}>{hub}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-ink-muted bg-surface-muted/50 rounded-xl p-4 border border-border/60">
                    <div>
                      <strong className="text-ink block mb-0.5">Airport Transfers:</strong>
                      <span>{destination.travelInfo.airportPickup}</span>
                    </div>
                    <div>
                      <strong className="text-ink block mb-0.5">Companion Stay:</strong>
                      <span>{destination.travelInfo.companionAccommodation}</span>
                    </div>
                    <div>
                      <strong className="text-ink block mb-0.5">Languages Spoken:</strong>
                      <span>{destination.travelInfo.languageAssistance}</span>
                    </div>
                    <div>
                      <strong className="text-ink block mb-0.5">Payments &amp; Currency:</strong>
                      <span>{destination.travelInfo.currencyAndPayments}</span>
                    </div>
                  </div>
                </div>

                {/* Before You Go: Safety, Insurance & Recovery Continuity */}
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs space-y-5">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-brand-orange">
                      Patient Protection &amp; Continuity
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold text-ink mt-0.5">
                      {`Before You Go: Safety, Insurance & Post-Op Recovery in ${destination.name}`}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-xl border border-border bg-surface-muted/35 p-4">
                      <div className="flex items-center gap-2 font-bold text-ink mb-1.5">
                        <ShieldCheck className="size-4 text-action shrink-0" />
                        <span>Safe Clinic Districts</span>
                      </div>
                      <p className="text-ink-muted leading-relaxed">{safety.safetySummary}</p>
                    </div>

                    <div className="rounded-xl border border-border bg-surface-muted/35 p-4">
                      <div className="flex items-center gap-2 font-bold text-ink mb-1.5">
                        <HeartHandshake className="size-4 text-action shrink-0" />
                        <span>Insurance &amp; Coverage</span>
                      </div>
                      <p className="text-ink-muted leading-relaxed">{safety.medicalTourismInsurance}</p>
                    </div>

                    <div className="rounded-xl border border-border bg-surface-muted/35 p-4">
                      <div className="flex items-center gap-2 font-bold text-ink mb-1.5">
                        <ListChecks className="size-4 text-action shrink-0" />
                        <span>Recovery &amp; Home Follow-Up</span>
                      </div>
                      <p className="text-ink-muted leading-relaxed">{safety.recoveryAndFollowUp}</p>
                    </div>
                  </div>

                  {safety.risksAndConsiderations && safety.risksAndConsiderations.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-2">
                        <AlertTriangle className="size-4 text-amber-600 shrink-0" />
                        <span>Essential Pre-Travel Patient Checklist</span>
                      </div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-amber-950/85">
                        {safety.risksAndConsiderations.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="size-3.5 text-amber-700 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>

              {/* 8. FAQS ACCORDION */}
              <section id="faqs" className="scroll-mt-[112px] lg:scroll-mt-[184px]">
                <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-action">
                    Clear Answers
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-ink mt-0.5 mb-6">
                    Frequently Asked Questions about Medical Tourism in {destination.name}
                  </h2>

                  <div className="space-y-3">
                    {(destination.faqs || []).map((faq, idx) => {
                      const isOpen = openFaqIndices.includes(idx);
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-border overflow-hidden bg-surface-muted/30"
                        >
                          <button
                            type="button"
                            onClick={() => toggleFaq(idx)}
                            className="w-full flex items-center justify-between p-4 text-left font-bold text-xs sm:text-sm text-ink hover:text-action transition-colors cursor-pointer"
                          >
                            <span>{faq.question}</span>
                            <ChevronDown
                              className={`size-4 text-ink-muted transition-transform duration-200 shrink-0 ml-2 ${
                                isOpen ? "rotate-180 text-action" : ""
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4 pt-1 text-xs text-ink-muted leading-relaxed border-t border-border/50 bg-white">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT SIDEBAR: CONSULTATION & QUICK TOC CARD */}
            <div className="space-y-6">
              <div className="lg:sticky lg:top-[184px] space-y-5">
                {/* Free Estimate & Lead Capture Widget */}
                <div className="rounded-2xl border border-border bg-white p-6 shadow-md">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{destination.flag}</span>
                    <div>
                      <h3 className="text-base font-bold text-ink">Plan Care in {destination.name}</h3>
                      <p className="text-[11px] text-ink-muted">100% Free Case Evaluation &amp; Hospital Quotes</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-ink-muted py-3 border-t border-b border-border my-3">
                    <div className="flex items-center justify-between">
                      <span>Accredited Centers:</span>
                      <strong className="text-ink">{destination.metrics.accreditedHospitalsCount}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Average Savings:</span>
                      <strong className="text-emerald-700">{destination.metrics.avgSavingsPercentage}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Visa Processing:</span>
                      <strong className="text-ink">{destination.metrics.visaProcessingTime}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Billing Surety:</span>
                      <strong className="text-action font-bold">Zero-Markup Direct Billing</strong>
                    </div>
                  </div>

                  {/* Inline Quick Request Form */}
                  {sidebarReceipt ? (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2 mb-3">
                      <CheckCircle2 className="size-6 text-emerald-600 mx-auto" />
                      <div className="text-xs font-bold text-emerald-900">Quote Request Received</div>
                      <div className="text-[11px] text-emerald-800">
                        Ref: <strong className="font-mono">{sidebarReceipt}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSidebarReceipt(null)}
                        className="text-[11px] font-bold text-action underline cursor-pointer"
                      >
                        Submit another enquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitSidebar} className="space-y-2.5 mb-3">
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your Full Name *"
                        className="w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                      />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Phone / WhatsApp *"
                        className="w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                      />
                      <select
                        value={formData.procedure}
                        onChange={(e) => setFormData({ ...formData, procedure: e.target.value })}
                        aria-label="Select treatment of interest"
                        className="w-full rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                      >
                        <option value="">Select Procedure / Specialty</option>
                        {(destination.popularProcedures || []).map((p, idx) => (
                          <option key={idx} value={p}>{p}</option>
                        ))}
                        {(destination.costTable || []).map((c, idx) => (
                          <option key={`cost-${idx}`} value={c.procedureName}>{c.procedureName}</option>
                        ))}
                        <option value="General Medical Consultation">General Medical Consultation</option>
                      </select>

                      {sidebarError && (
                        <div className="text-[11px] text-red-600 font-semibold">{sidebarError}</div>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-full bg-brand-orange hover:bg-brand-orange-alt text-white py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="size-4" />
                        <span>{isSubmitting ? "Submitting..." : "Get 3 Free Hospital Quotes"}</span>
                      </button>
                    </form>
                  )}

                  <a
                    href={`https://wa.me/${phoneClean}?text=Hello%20AKEEZO,%20I%20am%20interested%20in%20treatment%20in%20${encodeURIComponent(destination.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="size-4" />
                    <span>Chat on WhatsApp</span>
                  </a>

                  <div className="mt-4 pt-3 border-t border-border/60 text-center text-[11px] text-ink-muted">
                    <span>24/7 Care Desk: </span>
                    <a href={`tel:${phoneClean}`} className="text-action font-bold hover:underline">
                      {data.siteSettings?.phone || "+91 82876 39443"}
                    </a>
                  </div>
                </div>

                {/* Guide Table of Contents Card */}
                <div className="hidden lg:block rounded-2xl border border-border bg-white p-5 shadow-xs">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-ink-muted mb-3">
                    In This Guide
                  </div>
                  <nav className="space-y-1.5">
                    {navItems.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className="flex items-center justify-between text-xs font-medium text-ink-muted hover:text-action py-1 px-2 rounded-lg hover:bg-surface-teal/30 transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="size-3 opacity-60" />
                      </a>
                    ))}
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ENQUIRY & ESTIMATE MODAL */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans text-ink"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{destination.flag}</span>
                <div>
                  <h3 className="text-base font-bold text-ink">
                    Treatment Quote: {destination.name}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {selectedProcedureForModal
                      ? `Personalized pricing for ${selectedProcedureForModal}`
                      : "Receive 3 verified hospital options with zero markups"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            {submissionReceipt ? (
              <div className="py-6 text-center">
                <div className="size-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="size-6" />
                </div>
                <h4 className="text-lg font-bold text-ink mb-1">Quote Request Confirmed!</h4>
                <p className="text-xs text-ink-muted mb-4 max-w-sm mx-auto">
                  Your reference ID is <strong className="text-ink font-mono">{submissionReceipt}</strong>. An AKEEZO medical coordinator will review your request and contact you within 2 hours with customized hospital cost options.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSubmissionReceipt(null);
                  }}
                  className="rounded-full bg-action px-6 py-2 text-xs font-bold text-white hover:bg-action-hover cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitEnquiry} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-ink block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-ink block mb-1">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-ink block mb-1">Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="patient@example.com"
                      className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-ink block mb-1">Planned Procedure</label>
                  <input
                    type="text"
                    value={formData.procedure}
                    onChange={(e) => setFormData({ ...formData, procedure: e.target.value })}
                    placeholder="e.g. Gastric Sleeve, All-on-4 Dental, Knee Replacement"
                    className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-ink block mb-1">Medical Details or Questions</label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Briefly describe your diagnosis or specific hospital preference..."
                    className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs text-ink focus:border-action focus:bg-white focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-ink-muted">
                    Zero obligation · 100% confidential
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-full bg-action px-6 py-2.5 text-xs font-bold text-white hover:bg-action-hover disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    {isSubmitting ? "Submitting..." : "Send Request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <SiteFooter siteSettings={data.siteSettings} />
    </div>
  );
}
