import { z } from "zod";
import { SeoMetadataSchema } from "./content.js";

// ==========================================
// 1. CALCULATOR / PLAN MY JOURNEY SCHEMA
// ==========================================
export const CalculatorProcedureSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  category: z.string().default("General"),
  avgCostAbroad: z.string().default("$2,500"),
  avgCostHome: z.string().default("$15,000"),
  recoveryDays: z.string().default("7 - 14 days"),
  savingsPercentage: z.number().default(75),
  popular: z.boolean().default(false),
  active: z.boolean().default(true),
});

export type CalculatorProcedure = z.infer<typeof CalculatorProcedureSchema>;

export const DestinationCostMultiplierSchema = z.object({
  country: z.string(),
  multiplier: z.number().default(1.0),
  hotelPerNightUsd: z.number().default(45),
  visaFeeUsd: z.number().default(60),
});

export type DestinationCostMultiplier = z.infer<typeof DestinationCostMultiplierSchema>;

export const CalculatorPagePayloadSchema = z.object({
  headline: z.string().default("Surgery Cost Calculator Tool"),
  subheadline: z.string().default("Compare surgery costs across top medical destinations and accredited international hospitals."),
  badgeText: z.string().default("100% Free · No Commissions"),
  disclaimerText: z.string().default("All cost figures are indicative benchmarks verified across accredited partner hospitals."),
  procedures: z.array(CalculatorProcedureSchema).default([]),
  destinations: z.array(DestinationCostMultiplierSchema).default([]),
});

export type CalculatorPagePayload = z.infer<typeof CalculatorPagePayloadSchema>;

// ==========================================
// 2. DOCTORS & SPECIALISTS SCHEMA
// ==========================================
export const DoctorCatalogueItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  specialty: z.string().min(1),
  role: z.string().optional(),
  designation: z.string().optional(),
  experience: z.string().optional(),
  hospital: z.string().min(1),
  city: z.string().default("New Delhi"),
  country: z.string().default("India"),
  experienceYears: z.number().default(15),
  rating: z.number().default(4.9),
  reviewCount: z.number().default(120),
  consultationFeeUsd: z.string().default("$50 - $100"),
  procedures: z.array(z.string()).default([]),
  image: z.string().default("/uploads/doctors/doctor-default.jpg"),
  verified: z.boolean().default(true),
  active: z.boolean().default(true),
});

export type DoctorCatalogueItem = z.infer<typeof DoctorCatalogueItemSchema>;

export const DoctorsPagePayloadSchema = z.object({
  headline: z.string().default("World-Class Doctors, Personally Matched for You"),
  subheadline: z.string().default("Search, compare, and connect with premier surgeons and medical specialists globally."),
  searchPlaceholder: z.string().default("Search doctors by name, specialty, or hospital..."),
  featuredSpecialties: z.array(z.string()).default([]),
  doctors: z.array(DoctorCatalogueItemSchema).default([]),
});

export type DoctorsPagePayload = z.infer<typeof DoctorsPagePayloadSchema>;

// ==========================================
// 3. HOSPITALS SCHEMA
// ==========================================
export const HospitalCatalogueItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  city: z.string().default("New Delhi"),
  location: z.string().optional(),
  country: z.string().default("India"),
  accreditations: z.array(z.string()).default(["JCI", "NABH"]),
  accreditationText: z.string().optional(),
  bedsCount: z.number().default(500),
  rating: z.number().default(4.8),
  reviewCount: z.number().default(350),
  specialties: z.array(z.string()).default([]),
  image: z.string().default("/uploads/hospitals/hospital-default.jpg"),
  description: z.string().default("Premier multi-super-specialty healthcare facility."),
  verified: z.boolean().default(true),
  active: z.boolean().default(true),
});

export type HospitalCatalogueItem = z.infer<typeof HospitalCatalogueItemSchema>;

export const HospitalsPagePayloadSchema = z.object({
  headline: z.string().default("World-Class Hospitals, Personally Matched for You"),
  subheadline: z.string().default("Find the Best Hospitals for Your Treatment, Anywhere in the World"),
  searchPlaceholder: z.string().default("Search hospitals by name, city, or specialty..."),
  filterAccreditations: z.array(z.string()).default(["JCI", "NABH", "ISO", "NABL"]),
  hospitals: z.array(HospitalCatalogueItemSchema).default([]),
});

export type HospitalsPagePayload = z.infer<typeof HospitalsPagePayloadSchema>;

// ==========================================
// 4. TREATMENTS SCHEMA
// ==========================================
export const TreatmentCatalogueItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  slug: z.string().min(1),
  category: z.string().default("Surgical"),
  description: z.string().default("Comprehensive clinical treatment with accredited international surgeons."),
  href: z.string().default("/treatments"),
  image: z.string().default("/uploads/treatments/default.webp"),
  fallbackImage: z.string().default("https://d162jy5nwnavsz.cloudfront.net/static/pages/treatments/treatments-banner.webp"),
  procedures: z.array(z.string()).default([]),
  avgCostAbroad: z.string().default("$2,500 - $6,500"),
  avgCostHome: z.string().default("$12,000 - $25,000"),
  recoveryTime: z.string().default("7 - 14 days"),
  isTopTreatment: z.boolean().default(false),
  active: z.boolean().default(true),
});

export type TreatmentCatalogueItem = z.infer<typeof TreatmentCatalogueItemSchema>;

export const TreatmentsPagePayloadSchema = z.object({
  headline: z.string().default("Find The Best Treatments Worldwide"),
  subheadline: z.string().default("World-class care, anywhere in the world."),
  topTreatmentsTitle: z.string().default("Top Treatments on AKEEZO"),
  allTreatmentsTitle: z.string().default("All Treatments"),
  freeConsultationTitle: z.string().default("AKEEZO Care Is Absolutely Free"),
  freeConsultationSubtitle: z.string().default("Just discovery so you can choose what's right for you!"),
  confidentHealthcareTitle: z.string().default("Make Confident Healthcare Decisions"),
  confidentHealthcareSubtitle: z.string().default("Trusted information backed by real patient experiences."),
  treatments: z.array(TreatmentCatalogueItemSchema).default([]),
});

export type TreatmentsPagePayload = z.infer<typeof TreatmentsPagePayloadSchema>;

// ==========================================
// 5. DESTINATIONS SCHEMA
// ==========================================
export const DestinationCatalogueItemSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  country: z.string().min(1),
  slug: z.string().min(1),
  region: z.string().default("Asia").optional(),
  flag: z.string().default("🌐").optional(),
  cityHighlights: z.string().default("Major healthcare hubs"),
  popularProcedures: z.array(z.string()).default([]),
  savingsPercentage: z.number().default(70),
  hospitalCount: z.number().default(25),
  visaProcessingDays: z.string().default("3 - 5 days"),
  flightConnectivity: z.string().default("Direct international flights"),
  image: z.string().default("/uploads/destinations/default.jpg"),
  tagline: z.string().default("World-class care at a fraction of the cost"),
  featured: z.boolean().default(true),
  type: z.enum(["country", "city"]).default("country").optional(),
  active: z.boolean().default(true),
  verified: z.boolean().optional(),
  overviewMarkdown: z.string().optional(),
  whyChoosePoints: z.array(z.object({
    title: z.string(),
    description: z.string(),
    icon: z.string().default("ShieldCheck"),
  })).optional(),
  costTable: z.array(z.any()).optional(),
  travelInfo: z.any().optional(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
  galleryImages: z.array(z.string()).optional(),
  metrics: z.object({
    accreditedHospitalsCount: z.string().optional(),
    avgSavingsPercentage: z.string().optional(),
    annualMedicalTourists: z.string().optional(),
    visaProcessingTime: z.string().optional(),
  }).optional(),
}).passthrough();

export type DestinationCatalogueItem = z.infer<typeof DestinationCatalogueItemSchema>;

export const DestinationsPagePayloadSchema = z.object({
  sectionTitle: z.string().default("Explore Premier Medical Travel Destinations"),
  sectionSubtitle: z.string().default("Top accredited global hubs offering cutting-edge clinical infrastructure and massive cost savings."),
  headline: z.string().default("Premier Medical Tourism Destinations"),
  subheadline: z.string().default("Real hospitals. Real prices. Zero sales pressure."),
  heroImage: z.string().default("/uploads/destinations/hero.webp"),
  searchPlaceholder: z.string().default("Search destinations (e.g., Turkey, Mexico, Thailand, India, South Korea)..."),
  searchGuaranteeText: z.string().default("No sales. No commissions. Just discovery so you can choose what's right for you"),
  topDestinationsTitle: z.string().default("Top Destinations"),
  topDestinationsSubtitle: z.string().default("Top-rated international healthcare hubs with internationally accredited hospitals"),
  allDestinationsTitle: z.string().default("All Destinations"),
  allDestinationsSubtitle: z.string().default("Explore international accredited destinations & Indian quaternary healthcare cities"),
  freeConsultationTitle: z.string().default("AKEEZO Care Is Absolutely Free"),
  freeConsultationSubtitle: z.string().default("Just discovery so you can choose what's right for you!"),
  freeConsultationBadge: z.string().default("Heal in India & Worldwide Hubs"),
  freeConsultationCtaText: z.string().default("Get In Touch"),
  freeConsultationImage: z.string().default("/uploads/treatments/free-banner-model-v2.png"),
  freeConsultationCaption: z.string().default("World's Leading Medical Travel & Hospital Guidance Platform"),
  confidentHealthcareTitle: z.string().default("Make Confident Healthcare Decisions"),
  confidentHealthcareSubtitle: z.string().default("Trusted information backed by real patient experiences."),
  confidentHealthcareCtaText: z.string().default("Discover More"),
  confidentHealthcareImage: z.string().default("/uploads/treatments/confident-decisions.png"),
  planAbroadTitle: z.string().default("Help Me Plan My Treatment Abroad"),
  planAbroadSubtitle: z.string().default("Get unbiased clinical guidance, multi-hospital quote comparisons, and complete medical visa assistance."),
  planAbroadPrimaryCta: z.string().default("Request Free Treatment Plan"),
  planAbroadSecondaryCta: z.string().default("WhatsApp Care Coordinator"),
  planAbroadImage: z.string().default("/uploads/Plan Your Treatment Abroad.webp"),
  destinations: z.array(DestinationCatalogueItemSchema).default([]),
}).passthrough();

export type DestinationsPagePayload = z.infer<typeof DestinationsPagePayloadSchema>;

// ==========================================
// 6. COMMUNITY & PATIENT OPINIONS SCHEMA
// ==========================================
export const CommunityStoryItemSchema = z.object({
  id: z.string(),
  patientName: z.string().min(1),
  originCountry: z.string().default("United States"),
  destinationCountry: z.string().default("India"),
  hospitalName: z.string().default("Apollo Hospitals"),
  procedureName: z.string().default("Knee Replacement"),
  rating: z.number().min(1).max(5).default(5),
  reviewText: z.string().min(5),
  avatarUrl: z.string().default("/uploads/about/testi-review.webp"),
  verifiedPatient: z.boolean().default(true),
  reviewDate: z.string().default("2026-10-15"),
  active: z.boolean().default(true),
});

export type CommunityStoryItem = z.infer<typeof CommunityStoryItemSchema>;

export const CommunityPagePayloadSchema = z.object({
  sectionTitle: z.string().default("Real Stories, Real Recoveries"),
  sectionSubtitle: z.string().default("Verified patient experiences and honest reviews from across the globe."),
  testimonials: z.array(CommunityStoryItemSchema).default([]),
});

export type CommunityPagePayload = z.infer<typeof CommunityPagePayloadSchema>;

// ==========================================
// 7. ABOUT US SCHEMA
// ==========================================
export const AboutTeamMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  role: z.string().min(1),
  credentials: z.string().default("MD, FACP"),
  bio: z.string().default("Clinical coordinator and patient advocate with over a decade of international care management."),
  image: z.string().default("/uploads/about/team-0.webp"),
  active: z.boolean().default(true),
});

export type AboutTeamMember = z.infer<typeof AboutTeamMemberSchema>;

export const AboutStatsSchema = z.object({
  syncWithRealData: z.boolean().default(true),
  hospitals: z.string().default("10"),
  doctors: z.string().default("15"),
  countries: z.string().default("6"),
  googleRating: z.string().default("4.8"),
  googleReviewUrl: z.string().default("https://g.page/r/CdcHj8nzvnyEEBM/review"),
  trustScore: z.string().default("4.2"),
  trustpilotUrl: z.string().default("https://www.trustpilot.com/evaluate/akeezo.com"),
  patientsCoordinated: z.string().default("12,000+"),
  partnerHospitals: z.string().default("100+"),
  satisfactionRate: z.string().default("98.4%"),
  countriesServed: z.string().default("45+"),
});

export type AboutStats = z.infer<typeof AboutStatsSchema>;

export const AboutTestimonialItemSchema = z.object({
  id: z.string(),
  authorName: z.string().min(1),
  authorRoleOrLocation: z.string().default("Verified Patient"),
  avatarUrl: z.string().default("/images/placeholder.svg"),
  rating: z.number().min(1).max(5).default(5),
  quote: z.string().min(1),
  source: z.enum(["google", "trustpilot", "manual"]).default("manual"),
  sourceLabel: z.string().default("Verified Patient"),
  dateLabel: z.string().optional(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.number().default(0),
});
export type AboutTestimonialItem = z.infer<typeof AboutTestimonialItemSchema>;

export const ReviewBreakdownBarSchema = z.object({
  stars: z.number().min(1).max(5),
  count: z.number().min(0).default(0),
  percentage: z.number().min(0).max(100).default(0),
});
export type ReviewBreakdownBar = z.infer<typeof ReviewBreakdownBarSchema>;

export const ReviewsSummaryMetricsSchema = z.object({
  googleRating: z.string().default("4.8"),
  googleReviewCount: z.number().min(0).default(0),
  googleProfileUrl: z.string().default("https://g.page/r/CdcHj8nzvnyEEBM/review"),
  googleBreakdown: z.array(ReviewBreakdownBarSchema).default([]),
  trustpilotRating: z.string().default("4.2"),
  trustpilotReviewCount: z.number().min(0).default(0),
  trustpilotProfileUrl: z.string().default("https://www.trustpilot.com/evaluate/akeezo.com"),
  patientsWorldwideLabel: z.string().default("Global Care"),
  patientsCountriesLabel: z.string().default("US • UK • DE • AU"),
  patientsWorldwideQuote: z.string().default(""),
});
export type ReviewsSummaryMetrics = z.infer<typeof ReviewsSummaryMetricsSchema>;

export const AboutReviewsIntegrationStatusSchema = z.object({
  googleStatus: z.enum(["connected", "unconfigured", "error", "manual"]).default("unconfigured"),
  googleLastSyncedAt: z.string().optional(),
  googleLastError: z.string().optional(),
  trustpilotStatus: z.enum(["connected", "unconfigured", "error", "manual"]).default("unconfigured"),
  trustpilotLastSyncedAt: z.string().optional(),
  trustpilotLastError: z.string().optional(),
  usingFallback: z.boolean().default(true),
  resolvedFrom: z.enum(["live", "manual", "hybrid"]).default("manual"),
});
export type AboutReviewsIntegrationStatus = z.infer<typeof AboutReviewsIntegrationStatusSchema>;

export const AboutReviewsSectionSchema = z.object({
  sectionHeading: z.string().default("Testimonial"),
  sectionSubheading: z.string().default("Social Proof & Reviews Widgets"),
  activeSourceMode: z.enum(["auto", "manual"]).default("auto"),
  fallbackWhenBroken: z.boolean().default(true),
  manualSummary: ReviewsSummaryMetricsSchema.default({}),
  manualTestimonials: z.array(AboutTestimonialItemSchema).default([]),
  syncedSummary: ReviewsSummaryMetricsSchema.optional(),
  syncedTestimonials: z.array(AboutTestimonialItemSchema).default([]),
  integrationStatus: AboutReviewsIntegrationStatusSchema.optional(),
  resolvedSummary: ReviewsSummaryMetricsSchema.optional(),
  resolvedTestimonials: z.array(AboutTestimonialItemSchema).optional(),
});
export type AboutReviewsSection = z.infer<typeof AboutReviewsSectionSchema>;

export const AboutPagePayloadSchema = z.object({
  headline: z.string().default("Hey! We're AKEEZO"),
  subheadline: z.string().default("We're a team of patient advocates, healthcare researchers, and travel experts — obsessed with one thing: making world-class medical care reachable for anyone, anywhere."),
  mission: z.string().default("Eliminate global health disparities by connecting patients directly with accredited world-class medical centers."),
  vision: z.string().default("A world where borders do not restrict access to lifesaving, compassionate medical care."),
  stats: AboutStatsSchema.default({
    syncWithRealData: true,
    hospitals: "10",
    doctors: "15",
    countries: "6",
    googleRating: "4.8",
    googleReviewUrl: "https://g.page/r/CdcHj8nzvnyEEBM/review",
    trustScore: "4.2",
    trustpilotUrl: "https://www.trustpilot.com/evaluate/akeezo.com",
    patientsCoordinated: "12,000+",
    partnerHospitals: "100+",
    satisfactionRate: "98.4%",
    countriesServed: "45+",
  }),
  teamMembers: z.array(AboutTeamMemberSchema).default([]),
  reviewsSection: AboutReviewsSectionSchema.optional(),
});

export type AboutPagePayload = z.infer<typeof AboutPagePayloadSchema>;

// ==========================================
// 8. UNIFIED PAGE PAYLOAD & ITEM ACTIONS DTO
// ==========================================
export const UpdatePagePayloadDTO = z.object({
  title: z.string().optional(),
  payload: z.record(z.unknown()),
  seo: SeoMetadataSchema.optional(),
  publishImmediately: z.boolean().default(true),
});

export type UpdatePagePayloadDTO = z.infer<typeof UpdatePagePayloadDTO>;

export const ManageItemActionDTO = z.object({
  itemType: z.enum(["doctor", "hospital", "treatment", "destination", "community", "teamMember", "calculatorProcedure"]),
  action: z.enum(["create", "update", "delete", "toggleActive"]),
  item: z.record(z.unknown()),
  itemId: z.string().optional(),
});

export type ManageItemActionDTO = z.infer<typeof ManageItemActionDTO>;
