import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Star,
  CheckCircle2,
  AlertCircle,
  Building2,
  MapPin,
  Sparkles,
  ArrowUpDown,
  Filter,
  Download,
  Upload,
  ExternalLink,
  ArrowLeft,
  Eye,
  FileSpreadsheet,
  FileText,
  Sliders,
  Save,
  Globe,
  Share2,
  RefreshCw,
  LayoutGrid,
  List,
  DollarSign,
  HelpCircle,
  Plane,
  ShieldCheck,
  Compass,
  Calendar,
  Layers,
  ChevronDown,
  Info,
  Clock,
  Briefcase,
  Stethoscope,
  AlertTriangle,
  HeartHandshake
} from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import { useToast } from "@akeezo/ui";
import {
  exportToCsv,
  exportToJson,
  exportToExcel,
  parseImportedFile,
  type ExportColumn,
} from "../utils/exportImport.js";
import {
  TablePagination,
  SortHeader,
  sortItems,
  getNextSortDirection,
  SortDirection,
} from "./TablePagination.js";
import {
  ALL_DESTINATIONS,
  DEFAULT_DESTINATIONS_LANDING_PAYLOAD,
  getDestinationDetail,
  type DestinationCardItem,
  type DestinationLandingPayload,
  type DestinationProcedureCost,
  type DestinationCityHub,
  type DestinationTreatmentShowcase,
  type DestinationHospitalRef,
  type DestinationDoctorRef,
} from "@akeezo/contracts";

const DESTINATION_EXPORT_COLUMNS: ExportColumn[] = [
  { key: "name", label: "Destination Name" },
  { key: "slug", label: "Slug" },
  { key: "country", label: "Country" },
  { key: "region", label: "Region" },
  { key: "type", label: "Type" },
  { key: "flag", label: "Flag" },
  { key: "savingsPercentage", label: "Avg Savings (%)" },
  { key: "hospitalCount", label: "Accredited Hospitals" },
  { key: "visaProcessingDays", label: "Visa Processing Days" },
  { key: "flightConnectivity", label: "Flight Connectivity" },
  { key: "tagline", label: "Tagline" },
  { key: "cityHighlights", label: "City Highlights" },
  {
    key: "popularProcedures",
    label: "Popular Procedures",
    formatter: (val) => (Array.isArray(val) ? val.join("; ") : String(val || "")),
  },
  {
    key: "featured",
    label: "Featured in Carousel",
    formatter: (val) => (val ? "Yes" : "No"),
  },
  {
    key: "active",
    label: "Status",
    formatter: (val) => (val !== false ? "Active" : "Draft"),
  },
];

const EMPTY_DESTINATION_FORM: Partial<DestinationCardItem> & Record<string, any> = {
  id: "",
  name: "",
  slug: "",
  country: "",
  region: "Asia",
  flag: "🌐",
  type: "country",
  image: "/uploads/destinations/default.jpg",
  hospitalCount: 20,
  savingsPercentage: 70,
  visaProcessingDays: "3 - 5 days",
  flightConnectivity: "Direct international flights from major global airports",
  cityHighlights: "Major healthcare clusters and accredited clinical centers",
  popularProcedures: ["Cardiac Surgery", "Orthopedics", "Oncology"],
  tagline: "World-class healthcare at 70-85% lower costs with zero sales pressure",
  featured: false,
  active: true,
  verified: true,
  overviewMarkdown: "",
  whyChoosePoints: [
    {
      title: "JCI & ISO Accredited Centers",
      description: "Globally accredited facilities with strict infection control and English-speaking doctors.",
      icon: "ShieldCheck",
    },
    {
      title: "Significant Cost Advantages",
      description: "Save up to 75-85% compared to US and UK private healthcare costs with transparent itemised billing.",
      icon: "DollarSign",
    },
    {
      title: "Fast-Track Medical Visas",
      description: "Dedicated government medical travel visa processing in 2 to 5 business days.",
      icon: "FileText",
    },
  ],
  metrics: {
    accreditedHospitalsCount: "25+",
    avgSavingsPercentage: "70% - 85%",
    annualMedicalTourists: "500,000+",
    visaProcessingTime: "3 - 5 Days",
  },
  travelInfo: {
    visaTitle: "e-Medical Visa (e-Med)",
    visaDescription: "Fast-track online medical visa valid for 60-180 days with multiple entries for patients and up to two medical attendants.",
    visaProcessingDays: "3 - 5 business days",
    visaDocumentsNeeded: [
      "Valid passport with at least 6 months validity",
      "Official hospital invitation & treatment letter from treating institution",
      "Recent medical records and diagnosis reports",
      "Passport size color photographs",
    ],
    flightHubs: ["Direct flights from North America, Europe, Middle East, and Africa"],
    airportPickup: "Complimentary VIP ambulance / airport car pickup coordinated by AKEEZO Care Desks",
    localTransport: "Metro networks, verified app cabs (Uber), and private hospital concierge shuttles",
    companionAccommodation: "3-star to 5-star patient companion suites and guest houses within 1-2 km of hospitals ($25 - $80/night)",
    languageAssistance: "All treating doctors speak fluent English. Multi-lingual interpreters available for Arabic, French, Russian, and Spanish",
    currencyAndPayments: "Major credit cards, wire transfers, and cash accepted. Transparent hospital itemised billing with zero markups",
    bestTimeToVisit: "October through March offers pleasant, moderate weather across most clinical hubs",
  },
  costTable: [
    {
      procedureName: "Total Knee Replacement",
      specialty: "Orthopedics",
      destinationPrice: "$4,500 - $6,500",
      destinationPriceNum: 5500,
      usUkBenchmarkPrice: "$35,000 - $55,000",
      usUkBenchmarkPriceNum: 45000,
      savingsPercentage: 78,
      hospitalStayDays: "3 - 4 days",
      totalRecoveryDays: "12 - 14 days",
      inclusiveNote: "Includes implant, surgeon fee, hospital stay, pre-op workup & post-op physiotherapy.",
    },
  ],
  faqs: [
    {
      question: "Why should I choose this destination for medical treatment?",
      answer: "This destination offers internationally accredited quaternary hospitals, Western-trained surgeons, and significant cost savings without any compromise on clinical safety.",
    },
    {
      question: "How does AKEEZO assist with my medical visa and travel?",
      answer: "AKEEZO coordinates official hospital invitation letters, provides fast-track visa guidance, and arranges complimentary airport meet-and-greet transfers.",
    },
  ],
  galleryImages: [],
  title: "",
  seoDescription: "",
  headline: "",
  subheadline: "",
  popularTreatmentCards: [],
  cityHubs: [],
  hospitals: [],
  doctors: [],
  qualityStandards: {
    regulatoryBody: "Ministry of Health Regulatory Oversight",
    accreditationBody: "Joint Commission International (JCI) & ISO 9001",
    doctorVerificationGuide: "Verify attending surgeon board certifications and national medical license numbers prior to booking.",
    summary: "Leading private medical centers maintain strict international sterilization, clinical safety, and bilingual patient care standards.",
    badges: ["JCI Accredited", "ISO Certified", "Board-Certified Surgeons"],
  },
  safetyAndPlanning: {
    safetySummary: "Treatment takes place exclusively within established private healthcare corridors with verified airport-to-hospital patient escort.",
    medicalTourismInsurance: "Standard travel insurance typically excludes planned surgeries abroad. Dedicated Medical Tourism Complication Insurance (MTI) can be added for post-op surety.",
    recoveryAndFollowUp: "Before leaving your clinic, receive complete English surgical notes, pathology dossiers, and scheduled video follow-up sessions.",
    risksAndConsiderations: [
      "Verify individual surgeon board certification and hospital accreditation prior to booking",
      "Confirm written all-inclusive quotes cover surgeon fees, anesthesia, stay, and post-op medication",
      "Plan adequate recovery days in-country prior to boarding return flights",
    ],
  },
};

export const DestinationsManagerView: React.FC = () => {
  const { token } = useAuth();
  const toast = useToast();

  // Navigation / View State: "list" | "profile" | "page-settings"
  const [currentView, setCurrentView] = useState<"list" | "profile" | "page-settings">("list");
  const [activeProfileTab, setActiveProfileTab] = useState<string>("basic");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Page Level Data
  const [pagePayload, setPagePayload] = useState<DestinationLandingPayload>(DEFAULT_DESTINATIONS_LANDING_PAYLOAD);
  const [pageSeo, setPageSeo] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Items in Catalog
  const [items, setItems] = useState<DestinationCardItem[]>([]);

  // Selection & Bulk Actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "country" | "city">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured" | "standard">("all");

  // Sorting & Pagination
  const [sortField, setSortField] = useState<string | null>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Destination Item Editor State
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [profileFormData, setProfileFormData] = useState<any>(EMPTY_DESTINATION_FORM);

  // Procedure Cost Builder inside Tab 4
  const [newCostRow, setNewCostRow] = useState<DestinationProcedureCost>({
    procedureName: "",
    specialty: "General Surgery",
    destinationPrice: "$3,000",
    destinationPriceNum: 3000,
    usUkBenchmarkPrice: "$15,000",
    usUkBenchmarkPriceNum: 15000,
    savingsPercentage: 80,
    hospitalStayDays: "2 - 3 days",
    totalRecoveryDays: "7 - 10 days",
    inclusiveNote: "Includes surgeon fees, anesthesia, hospital stay, pre-op diagnostics, and medication.",
  });

  // New FAQ Builder inside Tab 7
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  // New Why Choose Builder inside Tab 2
  const [newWhyTitle, setNewWhyTitle] = useState("");
  const [newWhyDesc, setNewWhyDesc] = useState("");
  const [newWhyIcon, setNewWhyIcon] = useState("ShieldCheck");

  // Procedure Tag & Quality Badge Input inside Tab 2
  const [newProcedureTag, setNewProcedureTag] = useState("");
  const [newQualityBadge, setNewQualityBadge] = useState("");

  // Gallery Image Input inside Tab 1
  const [newGalleryUrl, setNewGalleryUrl] = useState("");

  // Treatment Showcase Card Builder inside Tab 2
  const [newTreatmentCard, setNewTreatmentCard] = useState<DestinationTreatmentShowcase>({
    name: "",
    slug: "",
    category: "Surgical Care",
    avgCostRange: "$3,500 - $8,000",
    savingsPercentage: 70,
    description: "",
    highlights: ["Board-Certified Surgeons", "Accredited Facility"],
  });

  // Live Directory Options & Custom Builders inside Tab 3
  const [directoryHospitals, setDirectoryHospitals] = useState<any[]>([]);
  const [directoryDoctors, setDirectoryDoctors] = useState<any[]>([]);
  const [selectedAttachHospital, setSelectedAttachHospital] = useState("");
  const [selectedAttachDoctor, setSelectedAttachDoctor] = useState("");
  const [newCustomHospital, setNewCustomHospital] = useState<DestinationHospitalRef>({
    id: "",
    name: "",
    slug: "",
    city: "",
    country: "",
    image: "/uploads/hospitals/hospital-default.jpg",
    rating: 4.9,
    accreditations: ["JCI"],
    specialties: ["Multi-Specialty"],
    bedsCount: 250,
    rankBadge: "JCI Accredited Center of Excellence",
  });
  const [newCustomDoctor, setNewCustomDoctor] = useState<DestinationDoctorRef>({
    id: "",
    name: "",
    slug: "",
    specialty: "",
    hospital: "",
    experience: "20+ Years",
    rating: 4.9,
    image: "/uploads/doctors/doctor-default.jpg",
  });

  // City Hub Builder inside Tab 4
  const [newCityHub, setNewCityHub] = useState<DestinationCityHub>({
    name: "",
    slug: "",
    tagline: "",
    accessNote: "",
    topSpecialties: [],
    hospitalCountLabel: "10+ Clinics",
    highlightNote: "",
  });
  const [newCitySpecialtiesText, setNewCitySpecialtiesText] = useState("");

  // Travel, Flight Hub & Risk Builders inside Tab 6
  const [newVisaDoc, setNewVisaDoc] = useState("");
  const [newFlightHub, setNewFlightHub] = useState("");
  const [newRiskItem, setNewRiskItem] = useState("");

  // 1. Fetch Page, Destinations Data, and Linked Hospitals/Doctors
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [destRes, hospRes, docRes] = await Promise.all([
        fetch("/api/v1/admin/pages/destinations", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/hospitals").catch(() => null),
        fetch("/api/v1/doctors").catch(() => null),
      ]);
      if (!destRes.ok) throw new Error(`HTTP error ${destRes.status}`);
      const json = await destRes.json();
      const payload = json.data?.payload || {};
      const fetchedItems: DestinationCardItem[] = Array.isArray(payload.destinations) && payload.destinations.length > 0
        ? payload.destinations
        : ALL_DESTINATIONS;

      if (hospRes && hospRes.ok) {
        const hJson = await hospRes.json();
        setDirectoryHospitals(Array.isArray(hJson.data) ? hJson.data : []);
      }
      if (docRes && docRes.ok) {
        const dJson = await docRes.json();
        setDirectoryDoctors(Array.isArray(dJson.data) ? dJson.data : []);
      }

      setPagePayload({
        ...DEFAULT_DESTINATIONS_LANDING_PAYLOAD,
        ...payload,
        destinations: fetchedItems,
      });
      setPageSeo(json.data?.seo || {});
      setItems(fetchedItems);
    } catch (err: any) {
      console.error("Failed to fetch destinations:", err);
      toast.info("Using bundled destination catalog.");
      setItems(ALL_DESTINATIONS);
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Executive KPI ribbon calculations
  const stats = useMemo(() => {
    const total = items.length;
    const active = items.filter((i) => i.active !== false).length;
    const draft = total - active;
    const featured = items.filter((i) => Boolean(i.featured)).length;
    const countries = items.filter((i) => i.type === "country" || !i.type).length;
    const indiaHubs = items.filter((i) => i.region === "India Hubs" || i.type === "city").length;
    return { total, active, draft, featured, countries, indiaHubs };
  }, [items]);

  // Filtering & Search
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (item.name || "").toLowerCase().includes(q);
        const matchesCountry = (item.country || "").toLowerCase().includes(q);
        const matchesSlug = (item.slug || "").toLowerCase().includes(q);
        const matchesCity = (item.cityHighlights || "").toLowerCase().includes(q);
        const matchesProcedures = Array.isArray(item.popularProcedures) &&
          item.popularProcedures.some((p) => p.toLowerCase().includes(q));
        if (!matchesName && !matchesCountry && !matchesSlug && !matchesCity && !matchesProcedures) {
          return false;
        }
      }

      if (regionFilter !== "all" && item.region !== regionFilter) {
        return false;
      }

      if (typeFilter !== "all" && (item.type || "country") !== typeFilter) {
        return false;
      }

      if (statusFilter === "active" && item.active === false) return false;
      if (statusFilter === "inactive" && item.active !== false) return false;

      if (featuredFilter === "featured" && !item.featured) return false;
      if (featuredFilter === "standard" && item.featured) return false;

      return true;
    });
  }, [items, searchQuery, regionFilter, typeFilter, statusFilter, featuredFilter]);

  // Sorting
  const sortedItems = useMemo(() => {
    if (!sortField) return filteredItems;
    return sortItems(filteredItems, sortField, sortDirection);
  }, [filteredItems, sortField, sortDirection]);

  // Pagination
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedItems.slice(start, start + pageSize);
  }, [sortedItems, currentPage, pageSize]);

  const handleSort = (field: string) => {
    const next = getNextSortDirection(sortField, field, sortDirection);
    setSortField(next.field);
    setSortDirection(next.direction);
  };

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(sortedItems.map((i) => String(i.id || i.slug))));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // 1-Click Status Toggle
  const handleToggleActive = async (item: DestinationCardItem) => {
    const itemId = String(item.id || item.slug);
    try {
      const res = await fetch(`/api/v1/admin/pages/destinations/items/${itemId}/toggle?collectionKey=destinations`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to toggle destination status");
      const json = await res.json();
      const newActive = json.data?.active;

      setItems((prev) =>
        prev.map((i) => (String(i.id || i.slug) === itemId ? { ...i, active: newActive } : i))
      );

      toast.success(`${item.name || item.country} is now ${newActive ? "Active" : "Draft"}.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to toggle status");
    }
  };

  // 1-Click Featured Carousel Star Toggle
  const handleToggleFeatured = async (item: DestinationCardItem) => {
    const itemId = String(item.id || item.slug);
    try {
      const res = await fetch(`/api/v1/admin/pages/destinations/items/${itemId}/toggle-featured?collectionKey=destinations`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to toggle featured status");
      const json = await res.json();
      const newFeatured = json.data?.featured;

      setItems((prev) =>
        prev.map((i) => (String(i.id || i.slug) === itemId ? { ...i, featured: newFeatured } : i))
      );

      toast.success(`${item.name || item.country} ${newFeatured ? "featured in top carousel" : "removed from carousel"}.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to toggle featured");
    }
  };

  // Delete Single Destination
  const handleDeleteItem = async (item: DestinationCardItem) => {
    const itemId = String(item.id || item.slug);
    if (!window.confirm(`Are you sure you want to delete destination "${item.name || item.country}"? This removes it from public directories immediately.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/v1/admin/pages/destinations/items/${itemId}?collectionKey=destinations`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete destination");

      setItems((prev) => prev.filter((i) => String(i.id || i.slug) !== itemId));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });

      toast.success(`${item.name || item.country} removed successfully.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete destination");
    }
  };

  // Bulk Status Change
  const handleBulkStatus = async (targetActive: boolean) => {
    if (selectedIds.size === 0) return;
    try {
      setSaving(true);
      const updatedList = items.map((i) => {
        if (selectedIds.has(String(i.id || i.slug))) {
          return { ...i, active: targetActive };
        }
        return i;
      });

      const res = await fetch("/api/v1/admin/pages/destinations", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payload: {
            ...pagePayload,
            destinations: updatedList,
          },
          seo: pageSeo,
          publishImmediately: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to save bulk update");

      setItems(updatedList);
      toast.success(`Updated ${selectedIds.size} destinations to ${targetActive ? "Active" : "Draft"}.`);
      setSelectedIds(new Set());
    } catch (err: any) {
      toast.error(err.message || "Bulk update failed");
    } finally {
      setSaving(false);
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`Are you sure you want to permanently delete ${selectedIds.size} selected destinations?`)) {
      return;
    }
    try {
      setSaving(true);
      const remaining = items.filter((i) => !selectedIds.has(String(i.id || i.slug)));

      const res = await fetch("/api/v1/admin/pages/destinations", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payload: {
            ...pagePayload,
            destinations: remaining,
          },
          seo: pageSeo,
          publishImmediately: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to delete selected items");

      setItems(remaining);
      toast.success(`Deleted ${selectedIds.size} destinations.`);
      setSelectedIds(new Set());
    } catch (err: any) {
      toast.error(err.message || "Bulk delete failed");
    } finally {
      setSaving(false);
    }
  };

  // Open Destination Editor View hydrated with complete CureMeAbroad detail schema
  const handleOpenEdit = (item: DestinationCardItem) => {
    setEditingItem(item);
    setIsNewItem(false);
    const hydrated = getDestinationDetail(item.slug, items) || getDestinationDetail(item.slug);
    setProfileFormData({
      ...EMPTY_DESTINATION_FORM,
      ...(hydrated || {}),
      ...item,
      title: item.title || hydrated?.title || `Medical Tourism in ${item.name || item.country}: Clinics & Costs 2026 | AKEEZO`,
      seoDescription: item.seoDescription || hydrated?.seoDescription || item.subheadline || hydrated?.subheadline || item.tagline,
      headline: item.headline || hydrated?.headline || `Medical Tourism in ${item.name || item.country}: Clinics & Costs 2026`,
      subheadline: item.subheadline || hydrated?.subheadline || item.tagline,
      heroImage: item.heroImage || item.image || hydrated?.heroImage || "/uploads/destinations/default.jpg",
      galleryImages: (item.galleryImages && item.galleryImages.length > 0) ? item.galleryImages : (hydrated?.galleryImages || []),
      overviewMarkdown: (item.overviewMarkdown && item.overviewMarkdown.trim()) ? item.overviewMarkdown : (hydrated?.overviewMarkdown || ""),
      whyChoosePoints: (item.whyChoosePoints && item.whyChoosePoints.length > 0) ? item.whyChoosePoints : (hydrated?.whyChoosePoints || EMPTY_DESTINATION_FORM.whyChoosePoints),
      popularTreatmentCards: (item.popularTreatmentCards && item.popularTreatmentCards.length > 0) ? item.popularTreatmentCards : (hydrated?.popularTreatmentCards || []),
      cityHubs: (item.cityHubs && item.cityHubs.length > 0) ? item.cityHubs : (hydrated?.cityHubs || []),
      hospitals: item.hospitals !== undefined ? item.hospitals : (hydrated?.hospitals || []),
      doctors: item.doctors !== undefined ? item.doctors : (hydrated?.doctors || []),
      travelInfo: { ...EMPTY_DESTINATION_FORM.travelInfo, ...(hydrated?.travelInfo || {}), ...(item.travelInfo || {}) },
      qualityStandards: { ...EMPTY_DESTINATION_FORM.qualityStandards, ...(hydrated?.qualityStandards || {}), ...(item.qualityStandards || {}) },
      safetyAndPlanning: { ...EMPTY_DESTINATION_FORM.safetyAndPlanning, ...(hydrated?.safetyAndPlanning || {}), ...(item.safetyAndPlanning || {}) },
      costTable: (item.costTable && item.costTable.length > 0) ? item.costTable : (hydrated?.costTable || EMPTY_DESTINATION_FORM.costTable),
      faqs: (item.faqs && item.faqs.length > 0) ? item.faqs : (hydrated?.faqs || EMPTY_DESTINATION_FORM.faqs),
      metrics: { ...EMPTY_DESTINATION_FORM.metrics, ...(hydrated?.metrics || {}), ...(item.metrics || {}) },
    });
    setActiveProfileTab("basic");
    setCurrentView("profile");
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsNewItem(true);
    const newId = `dest_${Date.now()}`;
    setProfileFormData({
      ...EMPTY_DESTINATION_FORM,
      id: newId,
      name: "",
      slug: "",
      country: "",
    });
    setActiveProfileTab("basic");
    setCurrentView("profile");
  };

  // Save Destination Profile Changes
  const handleSaveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileFormData.name || !profileFormData.slug) {
      toast.error("Destination Name and Slug are required.");
      return;
    }

    setSaving(true);
    try {
      const targetSlug = profileFormData.slug.toLowerCase().trim().replace(/[^a-z0-9_-]/g, "-");
      const cleanedItem: DestinationCardItem = {
        ...profileFormData,
        id: profileFormData.id || targetSlug,
        slug: targetSlug,
        hospitalCount: Number(profileFormData.hospitalCount) || 1,
        savingsPercentage: Number(profileFormData.savingsPercentage) || 50,
      };

      if (isNewItem) {
        const res = await fetch("/api/v1/admin/pages/destinations/items", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            collectionKey: "destinations",
            item: cleanedItem,
            publishImmediately: true,
          }),
        });
        if (!res.ok) throw new Error("Failed to add destination");
        setItems((prev) => [...prev, cleanedItem]);
        toast.success(`${cleanedItem.name} has been published to the directory.`);
      } else {
        const itemId = String(editingItem.id || editingItem.slug);
        const res = await fetch(`/api/v1/admin/pages/destinations/items/${itemId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            collectionKey: "destinations",
            item: cleanedItem,
            publishImmediately: true,
          }),
        });
        if (!res.ok) throw new Error("Failed to update destination");
        setItems((prev) =>
          prev.map((i) => (String(i.id || i.slug) === itemId ? cleanedItem : i))
        );
        toast.success(`${cleanedItem.name} changes published successfully.`);
      }

      setCurrentView("list");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  // Save Landing Page CMS Settings (All 6 Sections & SEO)
  const handleSavePageSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updatedPayload: DestinationLandingPayload = {
        ...pagePayload,
        destinations: items,
      };

      const res = await fetch("/api/v1/admin/pages/destinations", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payload: updatedPayload,
          seo: pageSeo,
          publishImmediately: true,
        }),
      });

      if (!res.ok) throw new Error("Failed to save landing page settings");

      toast.success("Destinations landing page copy & banners updated successfully.");
      setCurrentView("list");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  // Import handler
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      const parsed = await parseImportedFile(file);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error("No destination records found in file.");
      }

      const importedList: DestinationCardItem[] = parsed.map((row: any, idx: number) => {
        const name = row.name || row["Destination Name"] || row.country || `Imported Destination ${idx + 1}`;
        const slug = (row.slug || row["Slug"] || name).toLowerCase().replace(/[^a-z0-9_-]/g, "-");
        return {
          id: row.id || slug,
          name,
          slug,
          country: row.country || row["Country"] || name,
          region: (row.region || row["Region"] || "Asia") as any,
          flag: row.flag || row["Flag"] || "🌐",
          type: (row.type || "country") as any,
          image: row.image || "/uploads/destinations/default.jpg",
          hospitalCount: Number(row.hospitalCount || row["Accredited Hospitals"] || 10),
          savingsPercentage: Number(row.savingsPercentage || row["Avg Savings (%)"] || 70),
          visaProcessingDays: row.visaProcessingDays || row["Visa Processing Days"] || "3 - 5 days",
          flightConnectivity: row.flightConnectivity || "Direct international flights",
          tagline: row.tagline || row["Tagline"] || "World-class care",
          cityHighlights: row.cityHighlights || "Major healthcare hubs",
          popularProcedures: typeof row.popularProcedures === "string"
            ? row.popularProcedures.split(";").map((s: string) => s.trim())
            : Array.isArray(row.popularProcedures) ? row.popularProcedures : ["General Medicine"],
          featured: row.featured === "Yes" || Boolean(row.featured),
          active: row.active !== "Draft" && row.active !== false,
        };
      });

      // Merge by slug
      const map = new Map<string, DestinationCardItem>();
      items.forEach((it) => map.set(it.slug, it));
      importedList.forEach((it) => map.set(it.slug, { ...map.get(it.slug), ...it }));
      const merged = Array.from(map.values());

      // Persist to server
      const res = await fetch("/api/v1/admin/pages/destinations", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payload: { ...pagePayload, destinations: merged },
          seo: pageSeo,
          publishImmediately: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to persist imported destinations");

      setItems(merged);
      toast.success(`Imported ${importedList.length} destinations successfully.`);
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  // Render view
  return (
    <div className="space-y-6">
      {/* =========================================================================
          VIEW 1: LIST / DIRECTORY MANAGER
         ========================================================================= */}
      {currentView === "list" && (
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#007A6C]/10 text-[#007A6C] flex items-center justify-center font-bold">
                  <MapPin className="w-5 h-5 text-[#007A6C]" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                    Destinations & Medical Travel Hubs
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control global clinical corridors, visa benchmarks, hospital accreditation counts, procedure price charts, and landing page presentation.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2.5">
              <a
                href="/destinations"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Live Page
              </a>

              <button
                type="button"
                onClick={() => setCurrentView("page-settings")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#007A6C] bg-[#007A6C]/10 hover:bg-[#007A6C]/20 rounded-xl transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
                Page Settings
              </button>

              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Destination
              </button>
            </div>
          </div>

          {/* Executive KPI Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Hubs</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">All corridors</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-medium text-emerald-600 uppercase tracking-wider">Active Public</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.active}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Live on website</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-medium text-amber-600 uppercase tracking-wider">Featured Carousel</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{stats.featured}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Top spotlight</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Draft / Hidden</div>
              <div className="text-2xl font-bold text-slate-700 mt-1">{stats.draft}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Staged offline</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-medium text-[#007A6C] uppercase tracking-wider">Countries</div>
              <div className="text-2xl font-bold text-[#007A6C] mt-1">{stats.countries}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Sovereign destinations</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-medium text-teal-600 uppercase tracking-wider">Indian Hubs</div>
              <div className="text-2xl font-bold text-teal-700 mt-1">{stats.indiaHubs}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Quaternary cities</div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3.5">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              {/* Search Field */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search destination, country, procedures, or city hubs (e.g. Turkey, Bengaluru, Dental)..."
                  className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] focus:ring-1 focus:ring-[#007A6C] outline-none transition-all placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filter Selects */}
              <div className="flex items-center flex-wrap gap-2">
                <select
                  value={regionFilter}
                  onChange={(e) => {
                    setRegionFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none text-slate-700"
                >
                  <option value="all">All Regions</option>
                  <option value="India Hubs">India Hubs</option>
                  <option value="Asia">Asia</option>
                  <option value="Europe & Middle East">Europe & Middle East</option>
                  <option value="Americas">Americas</option>
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none text-slate-700"
                >
                  <option value="all">All Types</option>
                  <option value="country">Country</option>
                  <option value="city">City Hub</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none text-slate-700"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Drafts Only</option>
                </select>

                <select
                  value={featuredFilter}
                  onChange={(e) => {
                    setFeaturedFilter(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none text-slate-700"
                >
                  <option value="all">Carousel: All</option>
                  <option value="featured">Featured Only</option>
                  <option value="standard">Standard Only</option>
                </select>

                {/* View Switcher */}
                <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setViewMode("table")}
                    className={`p-1.5 rounded-lg text-xs transition-colors ${
                      viewMode === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-700"
                    }`}
                    title="Table View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg text-xs transition-colors ${
                      viewMode === "grid" ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-700"
                    }`}
                    title="Card Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>

                {/* Export / Import Menu */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => exportToCsv(sortedItems, DESTINATION_EXPORT_COLUMNS, "akeezo-destinations.csv")}
                    className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                    title="Export to CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => exportToExcel(sortedItems, DESTINATION_EXPORT_COLUMNS, "akeezo-destinations.xlsx")}
                    className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                    title="Export to Excel"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  </button>

                  <label className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer" title="Import Destinations CSV/JSON">
                    <Upload className="w-3.5 h-3.5" />
                    <input type="file" accept=".csv,.json" onChange={handleImportFile} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {/* Bulk Action Strip */}
            {selectedIds.size > 0 && (
              <div className="flex items-center justify-between p-2.5 bg-[#007A6C]/5 border border-[#007A6C]/20 rounded-xl text-xs">
                <span className="font-medium text-[#007A6C]">
                  {selectedIds.size} destination{selectedIds.size > 1 ? "s" : ""} selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleBulkStatus(true)}
                    className="px-2.5 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                  >
                    Activate Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkStatus(false)}
                    className="px-2.5 py-1 text-[11px] font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors"
                  >
                    Draft Selected
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkDelete}
                    className="px-2.5 py-1 text-[11px] font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
                  >
                    Delete Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="text-slate-400 hover:text-slate-600 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Content View: Table vs Card Grid */}
          {loading ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#007A6C] mb-2" />
              <p className="text-xs text-slate-500">Loading medical tourism destinations...</p>
            </div>
          ) : sortedItems.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
              <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No destinations found</p>
              <p className="text-xs text-slate-400 mt-1">Try relaxing your search query or region filter.</p>
            </div>
          ) : viewMode === "table" ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] uppercase tracking-wider font-semibold text-slate-600 select-none">
                      <th className="py-3 px-3.5 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.size > 0 && selectedIds.size === sortedItems.length}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          className="rounded border-slate-300 text-[#007A6C] focus:ring-[#007A6C]"
                        />
                      </th>
                      <SortHeader
                        field="name"
                        currentSortField={sortField}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        label="Destination"
                        className="py-3 px-3.5"
                      />
                      <SortHeader
                        field="region"
                        currentSortField={sortField}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        label="Region & Type"
                        className="py-3 px-3.5"
                      />
                      <SortHeader
                        field="savingsPercentage"
                        currentSortField={sortField}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        label="Savings & Hospitals"
                        className="py-3 px-3.5"
                      />
                      <th className="py-3 px-3.5">Visa & Logistics</th>
                      <th className="py-3 px-3.5 text-center">Featured</th>
                      <th className="py-3 px-3.5 text-center">Status</th>
                      <th className="py-3 px-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginatedItems.map((item) => {
                      const idStr = String(item.id || item.slug);
                      const isSelected = selectedIds.has(idStr);
                      return (
                        <tr
                          key={idStr}
                          className={`hover:bg-slate-50/70 transition-colors ${
                            isSelected ? "bg-[#007A6C]/5" : ""
                          }`}
                        >
                          <td className="py-3 px-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelect(idStr)}
                              className="rounded border-slate-300 text-[#007A6C] focus:ring-[#007A6C]"
                            />
                          </td>

                          {/* Destination Identity */}
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-3">
                              <div className="relative w-12 h-8 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/uploads/destinations/default.jpg";
                                  }}
                                />
                                <span className="absolute bottom-0.5 right-0.5 text-xs drop-shadow leading-none">
                                  {item.flag || "🌐"}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 flex items-center gap-1.5 truncate">
                                  <span>{item.name || item.country}</span>
                                  {item.verified !== false && (
                                    <span title="Verified Quaternary Care Corridor">
                                      <ShieldCheck className="w-3.5 h-3.5 text-[#007A6C] shrink-0" />
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono truncate">
                                  /destinations/{item.slug}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Region & Type */}
                          <td className="py-3 px-3.5">
                            <div className="font-medium text-slate-800">{item.region || "Asia"}</div>
                            <div className="text-[11px] text-slate-500 capitalize">
                              {item.type === "city" ? "City Hub" : "Country Corridor"}
                            </div>
                          </td>

                          {/* Savings & Hospitals */}
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[11px] border border-emerald-200">
                                {item.savingsPercentage}% Avg Savings
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {item.hospitalCount} Accredited Hospitals
                            </div>
                          </td>

                          {/* Visa & Connectivity */}
                          <td className="py-3 px-3.5 max-w-[200px]">
                            <div className="truncate text-slate-800 font-medium">
                              Visa: {item.visaProcessingDays || "3 - 5 days"}
                            </div>
                            <div className="truncate text-[11px] text-slate-500">
                              {item.cityHighlights || item.flightConnectivity || "Direct international flights"}
                            </div>
                          </td>

                          {/* Featured Carousel Star */}
                          <td className="py-3 px-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(item)}
                              title={item.featured ? "Featured in Hero Carousel (Click to remove)" : "Standard listing (Click to feature in Carousel)"}
                              className={`p-1.5 rounded-lg transition-colors ${
                                item.featured
                                  ? "text-amber-500 bg-amber-50 hover:bg-amber-100 border border-amber-200"
                                  : "text-slate-300 hover:text-slate-500 hover:bg-slate-100"
                              }`}
                            >
                              <Star className={`w-4 h-4 ${item.featured ? "fill-amber-400" : ""}`} />
                            </button>
                          </td>

                          {/* Active / Draft Status Toggle */}
                          <td className="py-3 px-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(item)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                                item.active !== false
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                  : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                              }`}
                            >
                              {item.active !== false ? "Active" : "Draft"}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <a
                                href={`/destinations/${item.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title="View Public Destination Page"
                                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(item)}
                                title="Edit Destination Profile"
                                className="p-1.5 text-[#007A6C] hover:bg-[#007A6C]/10 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item)}
                                title="Delete Destination"
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination */}
              <TablePagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalItems={sortedItems.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
              />
            </div>
          ) : (
            /* Card Grid View (Exact 2:1 Visual Preview) */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedItems.map((item) => (
                  <div
                    key={item.slug}
                    className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    {/* Card 2:1 Ratio Top Visual */}
                    <div className="relative aspect-[2/1] w-full bg-slate-900 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/uploads/destinations/default.jpg";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                      {/* Flag and Region Badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-xs font-medium border border-white/20">
                        <span>{item.flag || "🌐"}</span>
                        <span>{item.region}</span>
                      </div>

                      {/* Featured Star on Card */}
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(item)}
                        className={`absolute top-3 right-3 p-1.5 rounded-full backdrop-blur-md transition-all ${
                          item.featured
                            ? "bg-amber-500 text-white shadow"
                            : "bg-black/30 text-white/70 hover:text-white hover:bg-black/50"
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${item.featured ? "fill-white" : ""}`} />
                      </button>

                      {/* Bottom Banner Title */}
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <div className="text-base font-bold flex items-center gap-1.5">
                          <span>{item.name || item.country}</span>
                          {item.verified !== false && (
                            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-slate-200 truncate font-normal">
                          {item.tagline}
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-medium">Hospitals</span>
                          <span className="font-semibold text-slate-900">{item.hospitalCount} Verified</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-medium">Savings</span>
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Up to {item.savingsPercentage}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-medium">Visa</span>
                          <span className="text-slate-700 font-mono">{item.visaProcessingDays || "3 - 5 days"}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(item)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                            item.active !== false
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {item.active !== false ? "Active" : "Draft"}
                        </button>

                        <div className="flex items-center gap-1">
                          <a
                            href={`/destinations/${item.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 text-[#007A6C] hover:bg-[#007A6C]/10 rounded-lg font-medium"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Table Pagination */}
              <TablePagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalItems={sortedItems.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW 2: DESTINATION PROFILE EDITOR (5 TABS)
         ========================================================================= */}
      {currentView === "profile" && (
        <form onSubmit={handleSaveDestination} className="space-y-6">
          {/* Top Bar Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentView("list")}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                title="Back to Directory"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  {isNewItem ? "Add New Medical Tourism Destination" : `Edit Destination: ${profileFormData.name || profileFormData.country}`}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure clinical scope, inbound visas, accredited hospital capacity, procedure prices, and patient FAQs.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isNewItem && profileFormData.slug && (
                <a
                  href={`/destinations/${profileFormData.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Page
                </a>
              )}
              <button
                type="button"
                onClick={() => setCurrentView("list")}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl shadow-sm transition-all disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {isNewItem ? "Publish Destination" : "Save Changes"}
              </button>
            </div>
          </div>

          {/* 7 Tab Selector Bar (Complete CureMeAbroad Page CMS) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveProfileTab("basic")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "basic"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              1. Identity, SEO &amp; Gallery
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("clinical")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "clinical"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              2. Overview &amp; Treatments
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("providers")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "providers"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              3. Hospitals &amp; Doctors
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("cities")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "cities"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              4. Best Cities / Hubs
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("pricing")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "pricing"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              5. Cost Comparison Table
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("travel")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "travel"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              6. Visa, Travel &amp; Safety
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("faqs")}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "faqs"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              7. Verified FAQs
            </button>
          </div>

          {/* TAB 1: Core Identification, SEO & Gallery */}
          {activeProfileTab === "basic" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Core Identity, Detail Hero Copy, SEO &amp; Photo Collage</h2>
                <p className="text-xs text-slate-500">Controls both the directory card and the hero headline, SEO metadata, and photo gallery on /destinations/{profileFormData.slug || "slug"}.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Destination Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profileFormData.name || ""}
                    onChange={(e) => {
                      const name = e.target.value;
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        name,
                        slug: isNewItem ? name.toLowerCase().replace(/[^a-z0-9_-]/g, "-") : prev.slug,
                      }));
                    }}
                    placeholder="e.g. Mexico or Bengaluru"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    URL Slug <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={profileFormData.slug || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
                      }))
                    }
                    placeholder="e.g. mexico or bengaluru"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={profileFormData.country || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, country: e.target.value }))
                    }
                    placeholder="e.g. Mexico or India"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Geographic Region</label>
                  <select
                    value={profileFormData.region || "Asia"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, region: e.target.value }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  >
                    <option value="India Hubs">India Hubs</option>
                    <option value="Asia">Asia</option>
                    <option value="Europe & Middle East">Europe &amp; Middle East</option>
                    <option value="Americas">Americas</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Destination Type</label>
                  <select
                    value={profileFormData.type || "country"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, type: e.target.value }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  >
                    <option value="country">Country</option>
                    <option value="city">City Hub</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Flag Emoji</label>
                  <input
                    type="text"
                    value={profileFormData.flag || "🌐"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, flag: e.target.value }))
                    }
                    placeholder="e.g. 🇲🇽 or 🇮🇳"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Detail Page Headline, Subheadline & SEO */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="text-xs font-bold text-slate-800">Selected Destination Page Hero &amp; SEO Metadata</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Detail Page Headline (H1)</label>
                    <input
                      type="text"
                      value={profileFormData.headline || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({ ...prev, headline: e.target.value }))
                      }
                      placeholder="e.g. Medical Tourism in Mexico: Clinics & Costs 2026"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">SEO Browser Title</label>
                    <input
                      type="text"
                      value={profileFormData.title || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g. Medical Tourism in Mexico: Clinics & Costs 2026 | AKEEZO"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Detail Page Subheadline</label>
                  <textarea
                    rows={2}
                    value={profileFormData.subheadline || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, subheadline: e.target.value }))
                    }
                    placeholder="Accredited JCI & CSG Medical Centers, US-Trained Board-Certified Surgeons..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={profileFormData.seoDescription || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, seoDescription: e.target.value }))
                    }
                    placeholder="Compare JCI clinics, bariatric, dental, and orthopedic surgery costs..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Image URLs & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Directory Card / Hero Primary Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={profileFormData.heroImage || profileFormData.image || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          image: e.target.value,
                          heroImage: e.target.value,
                        }))
                      }
                      placeholder="/uploads/destinations/mexico.jpg"
                      className="flex-1 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                    />
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <img
                        src={profileFormData.heroImage || profileFormData.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/uploads/destinations/default.jpg";
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Short Card Tagline</label>
                  <input
                    type="text"
                    value={profileFormData.tagline || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, tagline: e.target.value }))
                    }
                    placeholder="e.g. Premier Healthcare Destination for North American Patients"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Photo Collage Gallery Images */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-800">Hero Photo Collage Images (Gallery URLs)</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(profileFormData.galleryImages || []).map((img: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                      <img
                        src={img}
                        alt={`Gallery ${idx + 1}`}
                        className="w-10 h-8 rounded object-cover shrink-0 bg-slate-200"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/uploads/destinations/default.jpg";
                        }}
                      />
                      <span className="text-[11px] font-mono text-slate-600 truncate flex-1">{img}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            galleryImages: (prev.galleryImages || []).filter((_: any, i: number) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 max-w-lg">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="/uploads/destinations/gallery-photo.webp"
                    className="flex-1 text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#007A6C] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newGalleryUrl.trim()) {
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          galleryImages: [...(prev.galleryImages || []), newGalleryUrl.trim()],
                        }));
                        setNewGalleryUrl("");
                      }
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl"
                  >
                    + Add Photo
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">City Highlights Summary String</label>
                <input
                  type="text"
                  value={profileFormData.cityHighlights || ""}
                  onChange={(e) =>
                    setProfileFormData((prev: any) => ({ ...prev, cityHighlights: e.target.value }))
                  }
                  placeholder="e.g. Tijuana, Los Algodones, Cancun, Guadalajara, Monterrey, Mexico City"
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              {/* Status Toggles Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profileFormData.active !== false}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, active: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-[#007A6C] focus:ring-[#007A6C]"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-800">Active Public Listing</span>
                    <p className="text-[11px] text-slate-500">Visible on /destinations directory</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(profileFormData.featured)}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, featured: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-800">Featured in Hero Carousel</span>
                    <p className="text-[11px] text-slate-500">Spotlighted in top 4 carousel</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profileFormData.verified !== false}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, verified: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-[#007A6C] focus:ring-[#007A6C]"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-800">Verified Quaternary Badge</span>
                    <p className="text-[11px] text-slate-500">Displays verified hospital badge</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: Overview, Clinical Advantages, Popular Treatments & Quality Standards */}
          {activeProfileTab === "clinical" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Overview Narrative, Key Metrics, Popular Treatments &amp; Quality Standards</h2>
                <p className="text-xs text-slate-500">Full editorial overview, trust metrics ribbon, why-choose highlights, specialty cards, and clinical governance.</p>
              </div>

              {/* Overview Markdown */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Destination Overview (Markdown Narrative)
                </label>
                <textarea
                  rows={5}
                  value={profileFormData.overviewMarkdown || ""}
                  onChange={(e) =>
                    setProfileFormData((prev: any) => ({ ...prev, overviewMarkdown: e.target.value }))
                  }
                  placeholder="Detailed narrative describing the healthcare infrastructure, accreditations, international patient corridors..."
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-[#007A6C] font-mono"
                />
              </div>

              {/* 4 Trust Metric Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Accredited Hospitals Count</label>
                  <input
                    type="number"
                    value={profileFormData.hospitalCount || 20}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        hospitalCount: Number(e.target.value) || 0,
                        metrics: {
                          ...(prev.metrics || {}),
                          accreditedHospitalsCount: `${e.target.value}+ Clinics`,
                        },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Average Savings (%)</label>
                  <input
                    type="number"
                    value={profileFormData.savingsPercentage || 70}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        savingsPercentage: Number(e.target.value) || 0,
                        metrics: {
                          ...(prev.metrics || {}),
                          avgSavingsPercentage: `${e.target.value}%`,
                        },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Annual Medical Tourists</label>
                  <input
                    type="text"
                    value={profileFormData.metrics?.annualMedicalTourists || "500,000+"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        metrics: {
                          ...(prev.metrics || {}),
                          annualMedicalTourists: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. 1.2M+ Patients"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fast-Track Visa Label</label>
                  <input
                    type="text"
                    value={profileFormData.metrics?.visaProcessingTime || profileFormData.visaProcessingDays || "3 - 5 Days"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        visaProcessingDays: e.target.value,
                        metrics: {
                          ...(prev.metrics || {}),
                          visaProcessingTime: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. Instant (Visa-Free / FMM)"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Quality & Accreditation Standards */}
              <div className="p-4 rounded-xl bg-teal-50/40 border border-teal-200 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-[#007A6C]" />
                  <span>Hospital Quality &amp; Credential Governance</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">National Regulatory Body</label>
                    <input
                      type="text"
                      value={profileFormData.qualityStandards?.regulatoryBody || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          qualityStandards: { ...(prev.qualityStandards || {}), regulatoryBody: e.target.value },
                        }))
                      }
                      placeholder="e.g. COFEPRIS / Ministry of Health"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">Accreditation Bodies</label>
                    <input
                      type="text"
                      value={profileFormData.qualityStandards?.accreditationBody || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          qualityStandards: { ...(prev.qualityStandards || {}), accreditationBody: e.target.value },
                        }))
                      }
                      placeholder="e.g. JCI, CSG, NABH"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Doctor Verification Guide</label>
                  <input
                    type="text"
                    value={profileFormData.qualityStandards?.doctorVerificationGuide || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        qualityStandards: { ...(prev.qualityStandards || {}), doctorVerificationGuide: e.target.value },
                      }))
                    }
                    placeholder="e.g. Verify Cédula Profesional via sep.gob.mx..."
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Quality Standards Summary</label>
                  <textarea
                    rows={2}
                    value={profileFormData.qualityStandards?.summary || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        qualityStandards: { ...(prev.qualityStandards || {}), summary: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Accreditation Badges</label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {(profileFormData.qualityStandards?.badges || []).map((badge: string, idx: number) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-teal-200 text-teal-800 text-[11px] font-semibold rounded-full">
                        {badge}
                        <button
                          type="button"
                          onClick={() =>
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              qualityStandards: {
                                ...(prev.qualityStandards || {}),
                                badges: (prev.qualityStandards?.badges || []).filter((_: any, i: number) => i !== idx),
                              },
                            }))
                          }
                          className="hover:text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-sm">
                    <input
                      type="text"
                      value={newQualityBadge}
                      onChange={(e) => setNewQualityBadge(e.target.value)}
                      placeholder="e.g. COFEPRIS Regulated"
                      className="flex-1 text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newQualityBadge.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            qualityStandards: {
                              ...(prev.qualityStandards || {}),
                              badges: [...(prev.qualityStandards?.badges || []), newQualityBadge.trim()],
                            },
                          }));
                          setNewQualityBadge("");
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#007A6C] rounded-lg"
                    >
                      + Badge
                    </button>
                  </div>
                </div>
              </div>

              {/* Popular Procedures Tags */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">
                  Quick Specialty Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {(profileFormData.popularProcedures || []).map((proc: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#007A6C]/10 text-[#007A6C] text-xs font-medium rounded-full"
                    >
                      {proc}
                      <button
                        type="button"
                        onClick={() => {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            popularProcedures: prev.popularProcedures.filter((_: any, i: number) => i !== idx),
                          }));
                        }}
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    value={newProcedureTag}
                    onChange={(e) => setNewProcedureTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (newProcedureTag.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            popularProcedures: [...(prev.popularProcedures || []), newProcedureTag.trim()],
                          }));
                          setNewProcedureTag("");
                        }
                      }
                    }}
                    placeholder="Type procedure name and press Add..."
                    className="flex-1 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newProcedureTag.trim()) {
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          popularProcedures: [...(prev.popularProcedures || []), newProcedureTag.trim()],
                        }));
                        setNewProcedureTag("");
                      }
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl transition-colors"
                  >
                    Add Tag
                  </button>
                </div>
              </div>

              {/* Popular Treatment Showcase Cards */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-800">
                    Popular Treatment Showcase Cards (Section 2 Grid)
                  </label>
                  <p className="text-[11px] text-slate-500">Highlighted medical treatment categories displayed with dynamic localized costs.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(profileFormData.popularTreatmentCards || []).map((tc: DestinationTreatmentShowcase, idx: number) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <input
                          type="text"
                          value={tc.name}
                          onChange={(e) => {
                            const updated = [...(profileFormData.popularTreatmentCards || [])];
                            updated[idx] = { ...tc, name: e.target.value };
                            setProfileFormData((prev: any) => ({ ...prev, popularTreatmentCards: updated }));
                          }}
                          className="text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-lg px-2 py-1 flex-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              popularTreatmentCards: (prev.popularTreatmentCards || []).filter((_: any, i: number) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={tc.category}
                          onChange={(e) => {
                            const updated = [...(profileFormData.popularTreatmentCards || [])];
                            updated[idx] = { ...tc, category: e.target.value };
                            setProfileFormData((prev: any) => ({ ...prev, popularTreatmentCards: updated }));
                          }}
                          placeholder="Category"
                          className="text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-1"
                        />
                        <input
                          type="text"
                          value={tc.avgCostRange}
                          onChange={(e) => {
                            const updated = [...(profileFormData.popularTreatmentCards || [])];
                            updated[idx] = { ...tc, avgCostRange: e.target.value };
                            setProfileFormData((prev: any) => ({ ...prev, popularTreatmentCards: updated }));
                          }}
                          placeholder="Cost Range ($3,000 - $8,000)"
                          className="text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-1 font-semibold text-[#007A6C]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={tc.description}
                        onChange={(e) => {
                          const updated = [...(profileFormData.popularTreatmentCards || [])];
                          updated[idx] = { ...tc, description: e.target.value };
                          setProfileFormData((prev: any) => ({ ...prev, popularTreatmentCards: updated }));
                        }}
                        className="w-full text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-1"
                      />
                    </div>
                  ))}
                </div>

                {/* Add Treatment Card */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Add Popular Treatment Card</div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={newTreatmentCard.name}
                      onChange={(e) => setNewTreatmentCard((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Treatment Name (e.g. Bariatric Surgery)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                    <input
                      type="text"
                      value={newTreatmentCard.category}
                      onChange={(e) => setNewTreatmentCard((prev) => ({ ...prev, category: e.target.value }))}
                      placeholder="Category"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                    <input
                      type="text"
                      value={newTreatmentCard.avgCostRange}
                      onChange={(e) => setNewTreatmentCard((prev) => ({ ...prev, avgCostRange: e.target.value }))}
                      placeholder="Cost Range (e.g. $4,000 - $8,500)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                    <input
                      type="text"
                      value={newTreatmentCard.slug || ""}
                      onChange={(e) => setNewTreatmentCard((prev) => ({ ...prev, slug: e.target.value }))}
                      placeholder="Treatment Slug (optional)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C] font-mono"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newTreatmentCard.description}
                      onChange={(e) => setNewTreatmentCard((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief clinical overview..."
                      className="flex-1 text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newTreatmentCard.name.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            popularTreatmentCards: [...(prev.popularTreatmentCards || []), newTreatmentCard],
                          }));
                          setNewTreatmentCard({
                            name: "",
                            slug: "",
                            category: "Surgical Care",
                            avgCostRange: "$3,500 - $8,000",
                            savingsPercentage: 70,
                            description: "",
                            highlights: ["Board-Certified Surgeons", "Accredited Facility"],
                          });
                        }
                      }}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-lg shrink-0"
                    >
                      + Add Treatment Card
                    </button>
                  </div>
                </div>
              </div>

              {/* Why Choose Destination Bullet Points (Inline Editable) */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">
                  Why Choose Points (Key Clinical Advantages)
                </label>

                <div className="space-y-2.5">
                  {(profileFormData.whyChoosePoints || []).map((pt: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-2 flex-1">
                        <input
                          type="text"
                          value={pt.title}
                          onChange={(e) => {
                            const updated = [...(profileFormData.whyChoosePoints || [])];
                            updated[idx] = { ...pt, title: e.target.value };
                            setProfileFormData((prev: any) => ({ ...prev, whyChoosePoints: updated }));
                          }}
                          className="w-full text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                        />
                        <input
                          type="text"
                          value={pt.description}
                          onChange={(e) => {
                            const updated = [...(profileFormData.whyChoosePoints || [])];
                            updated[idx] = { ...pt, description: e.target.value };
                            setProfileFormData((prev: any) => ({ ...prev, whyChoosePoints: updated }));
                          }}
                          className="w-full text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            whyChoosePoints: prev.whyChoosePoints.filter((_: any, i: number) => i !== idx),
                          }));
                        }}
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Why Choose Point */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Add Clinical Advantage</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={newWhyTitle}
                      onChange={(e) => setNewWhyTitle(e.target.value)}
                      placeholder="Title: e.g. JCI & COFEPRIS Accredited"
                      className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
                    <input
                      type="text"
                      value={newWhyDesc}
                      onChange={(e) => setNewWhyDesc(e.target.value)}
                      placeholder="Description: e.g. Hospitals meet US surgical safety..."
                      className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
                    <select
                      value={newWhyIcon}
                      onChange={(e) => setNewWhyIcon(e.target.value)}
                      className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    >
                      <option value="ShieldCheck">Shield Icon</option>
                      <option value="DollarSign">Cost Savings Icon</option>
                      <option value="MapPin">Proximity Icon</option>
                      <option value="Award">Accreditation Award Icon</option>
                      <option value="Languages">Bilingual Support Icon</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (newWhyTitle.trim()) {
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          whyChoosePoints: [
                            ...(prev.whyChoosePoints || []),
                            { title: newWhyTitle.trim(), description: newWhyDesc.trim(), icon: newWhyIcon },
                          ],
                        }));
                        setNewWhyTitle("");
                        setNewWhyDesc("");
                      }
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium text-[#007A6C] bg-white border border-[#007A6C]/30 hover:bg-[#007A6C]/5 rounded-xl transition-colors"
                  >
                    + Add Advantage
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Accredited Hospitals & Specialist Doctors */}
          {activeProfileTab === "providers" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-8">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Featured Hospitals &amp; Specialist Doctors on Destination Page</h2>
                <p className="text-xs text-slate-500">Attach hospitals/clinics and doctors from the main directories or add custom institution cards.</p>
              </div>

              {/* HOSPITALS SECTION */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Top Accredited Hospitals ({(profileFormData.hospitals || []).length})
                  </h3>
                  {directoryHospitals.length > 0 && (
                    <div className="flex gap-2">
                      <select
                        value={selectedAttachHospital}
                        onChange={(e) => setSelectedAttachHospital(e.target.value)}
                        className="text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg max-w-[260px]"
                      >
                        <option value="">Attach from Hospitals Directory...</option>
                        {directoryHospitals.map((dh: any) => (
                          <option key={dh.slug || dh.id} value={dh.slug || dh.id}>
                            {dh.name} ({dh.city || dh.country || "Hub"})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const match = directoryHospitals.find((d: any) => (d.slug || d.id) === selectedAttachHospital);
                          if (match) {
                            const newRef: DestinationHospitalRef = {
                              id: String(match.id || match.slug),
                              name: match.name,
                              slug: match.slug,
                              city: match.city || profileFormData.name || "",
                              country: match.country || profileFormData.country || "",
                              image: match.image || "/uploads/hospitals/hospital-default.jpg",
                              rating: Number(match.rating) || 4.9,
                              accreditations: Array.isArray(match.accreditations) && match.accreditations.length > 0 ? match.accreditations : ["JCI"],
                              specialties: Array.isArray(match.specialties) && match.specialties.length > 0 ? match.specialties : ["Multi-Specialty"],
                              bedsCount: Number(match.bedsCount) || 300,
                              rankBadge: match.rankBadge || "JCI Accredited Center of Excellence",
                            };
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              hospitals: [...(prev.hospitals || []).filter((h: any) => h.slug !== newRef.slug), newRef],
                            }));
                            setSelectedAttachHospital("");
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#007A6C] rounded-lg"
                      >
                        + Attach
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(profileFormData.hospitals || []).map((hosp: DestinationHospitalRef, idx: number) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={hosp.image}
                          alt={hosp.name}
                          className="w-14 h-12 rounded-lg object-cover bg-slate-200 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/uploads/hospitals/hospital-default.jpg";
                          }}
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900">{hosp.name}</div>
                          <div className="text-[11px] text-slate-600">{hosp.city}, {hosp.country} · {hosp.bedsCount} Beds</div>
                          <div className="text-[10px] text-[#007A6C] font-medium mt-0.5">{hosp.rankBadge}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            hospitals: (prev.hospitals || []).filter((_: any, i: number) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Custom Hospital Card */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Add Custom Hospital Card</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newCustomHospital.name}
                      onChange={(e) => setNewCustomHospital((p) => ({
                        ...p,
                        name: e.target.value,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                      }))}
                      placeholder="Hospital Name"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newCustomHospital.city}
                      onChange={(e) => setNewCustomHospital((p) => ({ ...p, city: e.target.value }))}
                      placeholder="City (e.g. Tijuana)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newCustomHospital.rankBadge}
                      onChange={(e) => setNewCustomHospital((p) => ({ ...p, rankBadge: e.target.value }))}
                      placeholder="Badge (e.g. JCI & CSG Accredited)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newCustomHospital.image}
                      onChange={(e) => setNewCustomHospital((p) => ({ ...p, image: e.target.value }))}
                      placeholder="Image URL"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg font-mono"
                    />
                    <input
                      type="number"
                      value={newCustomHospital.bedsCount}
                      onChange={(e) => setNewCustomHospital((p) => ({ ...p, bedsCount: Number(e.target.value) || 100 }))}
                      placeholder="Beds Count"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newCustomHospital.name.trim()) {
                          const itemToAdd: DestinationHospitalRef = {
                            ...newCustomHospital,
                            id: newCustomHospital.slug || `hosp_${Date.now()}`,
                            country: newCustomHospital.country || profileFormData.country || profileFormData.name || "",
                          };
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            hospitals: [...(prev.hospitals || []), itemToAdd],
                          }));
                          setNewCustomHospital({
                            id: "",
                            name: "",
                            slug: "",
                            city: "",
                            country: "",
                            image: "/uploads/hospitals/hospital-default.jpg",
                            rating: 4.9,
                            accreditations: ["JCI"],
                            specialties: ["Multi-Specialty"],
                            bedsCount: 250,
                            rankBadge: "JCI Accredited Center of Excellence",
                          });
                        }
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-lg"
                    >
                      + Add Hospital Card
                    </button>
                  </div>
                </div>
              </div>

              {/* DOCTORS SECTION */}
              <div className="space-y-4 pt-6 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Leading Specialists &amp; Surgeons ({(profileFormData.doctors || []).length})
                  </h3>
                  {directoryDoctors.length > 0 && (
                    <div className="flex gap-2">
                      <select
                        value={selectedAttachDoctor}
                        onChange={(e) => setSelectedAttachDoctor(e.target.value)}
                        className="text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg max-w-[260px]"
                      >
                        <option value="">Attach from Doctors Directory...</option>
                        {directoryDoctors.map((dd: any) => (
                          <option key={dd.slug || dd.id} value={dd.slug || dd.id}>
                            {dd.name} ({dd.specialty || dd.role || "Specialist"})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const match = directoryDoctors.find((d: any) => (d.slug || d.id) === selectedAttachDoctor);
                          if (match) {
                            const newRef: DestinationDoctorRef = {
                              id: String(match.id || match.slug),
                              name: match.name,
                              slug: match.slug,
                              specialty: match.specialty || match.role || "Senior Specialist",
                              hospital: match.hospital || "",
                              experience: match.experience || (match.experienceYears ? `${match.experienceYears}+ Years` : "15+ Years"),
                              rating: Number(match.rating) || 4.9,
                              image: match.image || "/uploads/doctors/doctor-default.jpg",
                            };
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              doctors: [...(prev.doctors || []).filter((d: any) => d.slug !== newRef.slug), newRef],
                            }));
                            setSelectedAttachDoctor("");
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#007A6C] rounded-lg"
                      >
                        + Attach
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(profileFormData.doctors || []).map((doc: DestinationDoctorRef, idx: number) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={doc.image}
                          alt={doc.name}
                          className="w-12 h-12 rounded-lg object-cover object-top bg-slate-200 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/uploads/doctors/doctor-default.jpg";
                          }}
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900">{doc.name}</div>
                          <div className="text-[11px] text-[#007A6C] font-semibold">{doc.specialty}</div>
                          <div className="text-[11px] text-slate-500">{doc.hospital} · {doc.experience}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            doctors: (prev.doctors || []).filter((_: any, i: number) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Custom Doctor Card */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Add Custom Specialist Card</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newCustomDoctor.name}
                      onChange={(e) => setNewCustomDoctor((p) => ({
                        ...p,
                        name: e.target.value,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                      }))}
                      placeholder="Doctor Name (e.g. Dr. Alejandro Lopez)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newCustomDoctor.specialty}
                      onChange={(e) => setNewCustomDoctor((p) => ({ ...p, specialty: e.target.value }))}
                      placeholder="Specialty"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newCustomDoctor.hospital}
                      onChange={(e) => setNewCustomDoctor((p) => ({ ...p, hospital: e.target.value }))}
                      placeholder="Affiliated Hospital"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newCustomDoctor.experience}
                      onChange={(e) => setNewCustomDoctor((p) => ({ ...p, experience: e.target.value }))}
                      placeholder="Experience (e.g. 20+ Years)"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newCustomDoctor.image}
                      onChange={(e) => setNewCustomDoctor((p) => ({ ...p, image: e.target.value }))}
                      placeholder="Photo URL"
                      className="text-xs p-2 bg-white border border-slate-200 rounded-lg font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newCustomDoctor.name.trim()) {
                          const docAdd: DestinationDoctorRef = {
                            ...newCustomDoctor,
                            id: newCustomDoctor.slug || `doc_${Date.now()}`,
                          };
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            doctors: [...(prev.doctors || []), docAdd],
                          }));
                          setNewCustomDoctor({
                            id: "",
                            name: "",
                            slug: "",
                            specialty: "",
                            hospital: "",
                            experience: "20+ Years",
                            rating: 4.9,
                            image: "/uploads/doctors/doctor-default.jpg",
                          });
                        }
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-lg"
                    >
                      + Add Doctor Card
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Top Medical Tourism Cities & Hubs */}
          {activeProfileTab === "cities" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Best Cities &amp; Medical Tourism Hubs</h2>
                <p className="text-xs text-slate-500">Manage regional corridors (e.g. Tijuana, Los Algodones, Cancun, Monterrey) rendered in the Best Cities section.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(profileFormData.cityHubs || []).map((hub: DestinationCityHub, idx: number) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <input
                        type="text"
                        value={hub.name}
                        onChange={(e) => {
                          const updated = [...(profileFormData.cityHubs || [])];
                          updated[idx] = { ...hub, name: e.target.value };
                          setProfileFormData((prev: any) => ({ ...prev, cityHubs: updated }));
                        }}
                        className="text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            cityHubs: (prev.cityHubs || []).filter((_: any, i: number) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={hub.tagline}
                      onChange={(e) => {
                        const updated = [...(profileFormData.cityHubs || [])];
                        updated[idx] = { ...hub, tagline: e.target.value };
                        setProfileFormData((prev: any) => ({ ...prev, cityHubs: updated }));
                      }}
                      placeholder="Tagline"
                      className="w-full text-xs text-amber-700 font-semibold bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={hub.accessNote}
                        onChange={(e) => {
                          const updated = [...(profileFormData.cityHubs || [])];
                          updated[idx] = { ...hub, accessNote: e.target.value };
                          setProfileFormData((prev: any) => ({ ...prev, cityHubs: updated }));
                        }}
                        placeholder="Access / Airport / Border Note"
                        className="text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-1"
                      />
                      <input
                        type="text"
                        value={hub.hospitalCountLabel || ""}
                        onChange={(e) => {
                          const updated = [...(profileFormData.cityHubs || [])];
                          updated[idx] = { ...hub, hospitalCountLabel: e.target.value };
                          setProfileFormData((prev: any) => ({ ...prev, cityHubs: updated }));
                        }}
                        placeholder="Hospital count badge"
                        className="text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-1"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={hub.highlightNote}
                      onChange={(e) => {
                        const updated = [...(profileFormData.cityHubs || [])];
                        updated[idx] = { ...hub, highlightNote: e.target.value };
                        setProfileFormData((prev: any) => ({ ...prev, cityHubs: updated }));
                      }}
                      className="w-full text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-1"
                    />
                  </div>
                ))}
              </div>

              {/* Add New City Hub */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-700">Add Medical City / Hub</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={newCityHub.name}
                    onChange={(e) => setNewCityHub((p) => ({ ...p, name: e.target.value }))}
                    placeholder="City Name (e.g. Tijuana)"
                    className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={newCityHub.tagline}
                    onChange={(e) => setNewCityHub((p) => ({ ...p, tagline: e.target.value }))}
                    placeholder="Tagline (e.g. Border Bariatric Capital)"
                    className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={newCityHub.hospitalCountLabel || ""}
                    onChange={(e) => setNewCityHub((p) => ({ ...p, hospitalCountLabel: e.target.value }))}
                    placeholder="Clinics Count (e.g. 14+ Accredited Clinics)"
                    className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newCityHub.accessNote}
                    onChange={(e) => setNewCityHub((p) => ({ ...p, accessNote: e.target.value }))}
                    placeholder="Access Note (e.g. 15 mins via CBX skybridge)"
                    className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    value={newCitySpecialtiesText}
                    onChange={(e) => setNewCitySpecialtiesText(e.target.value)}
                    placeholder="Top Specialties (comma-separated)"
                    className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newCityHub.highlightNote}
                    onChange={(e) => setNewCityHub((p) => ({ ...p, highlightNote: e.target.value }))}
                    placeholder="City medical district description..."
                    className="flex-1 text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newCityHub.name.trim()) {
                        const specs = newCitySpecialtiesText
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          cityHubs: [...(prev.cityHubs || []), { ...newCityHub, topSpecialties: specs }],
                        }));
                        setNewCityHub({
                          name: "",
                          slug: "",
                          tagline: "",
                          accessNote: "",
                          topSpecialties: [],
                          hospitalCountLabel: "10+ Clinics",
                          highlightNote: "",
                        });
                        setNewCitySpecialtiesText("");
                      }
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-lg shrink-0"
                  >
                    + Add City Hub
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Real Cost Comparison Table (Inline Editable) */}
          {activeProfileTab === "pricing" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Procedure Price Benchmarks &amp; Savings Table</h2>
                <p className="text-xs text-slate-500">
                  Edit procedure costs inline (stored in USD baseline and automatically formatted &amp; converted to visitor currencies on the website).
                </p>
              </div>

              {/* Table of Existing Cost Items (Inline Editable) */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="py-2.5 px-2.5">Procedure &amp; Inclusions</th>
                      <th className="py-2.5 px-2.5">Specialty</th>
                      <th className="py-2.5 px-2.5">Destination ($)</th>
                      <th className="py-2.5 px-2.5">US/UK ($)</th>
                      <th className="py-2.5 px-2.5">Stay / Recovery</th>
                      <th className="py-2.5 px-2.5 text-right">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(profileFormData.costTable || []).map((row: DestinationProcedureCost, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50 align-top">
                        <td className="py-2 px-2.5 space-y-1 min-w-[200px]">
                          <input
                            type="text"
                            value={row.procedureName}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, procedureName: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            className="w-full text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded px-2 py-1"
                          />
                          <input
                            type="text"
                            value={row.inclusiveNote || ""}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, inclusiveNote: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            placeholder="Inclusive note..."
                            className="w-full text-[11px] text-slate-500 bg-white border border-slate-200 rounded px-2 py-1"
                          />
                        </td>
                        <td className="py-2 px-2.5">
                          <input
                            type="text"
                            value={row.specialty}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, specialty: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            className="w-32 text-xs text-slate-700 bg-white border border-slate-200 rounded px-2 py-1"
                          />
                        </td>
                        <td className="py-2 px-2.5 space-y-1">
                          <input
                            type="text"
                            value={row.destinationPrice}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, destinationPrice: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            className="w-24 text-xs font-bold text-[#007A6C] bg-white border border-slate-200 rounded px-2 py-1"
                          />
                          <div className="text-[10px] text-emerald-700 font-bold">Save {row.savingsPercentage}%</div>
                        </td>
                        <td className="py-2 px-2.5 space-y-1">
                          <input
                            type="text"
                            value={row.usUkBenchmarkPrice}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, usUkBenchmarkPrice: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            className="w-24 text-xs text-slate-600 bg-white border border-slate-200 rounded px-2 py-1"
                          />
                          <input
                            type="number"
                            value={row.savingsPercentage}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, savingsPercentage: Number(e.target.value) || 0 };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            className="w-16 text-[10px] bg-white border border-slate-200 rounded px-1.5 py-0.5"
                            title="Savings %"
                          />
                        </td>
                        <td className="py-2 px-2.5 space-y-1">
                          <input
                            type="text"
                            value={row.hospitalStayDays}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, hospitalStayDays: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            placeholder="Stay"
                            className="w-24 text-[11px] bg-white border border-slate-200 rounded px-2 py-1"
                          />
                          <input
                            type="text"
                            value={row.totalRecoveryDays}
                            onChange={(e) => {
                              const updated = [...(profileFormData.costTable || [])];
                              updated[idx] = { ...row, totalRecoveryDays: e.target.value };
                              setProfileFormData((prev: any) => ({ ...prev, costTable: updated }));
                            }}
                            placeholder="Recovery"
                            className="w-24 text-[11px] bg-white border border-slate-200 rounded px-2 py-1"
                          />
                        </td>
                        <td className="py-2 px-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setProfileFormData((prev: any) => ({
                                ...prev,
                                costTable: prev.costTable.filter((_: any, i: number) => i !== idx),
                              }));
                            }}
                            className="text-slate-400 hover:text-red-500 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add New Procedure Cost Row */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800">Add Procedure Cost Row</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Procedure Name</label>
                    <input
                      type="text"
                      value={newCostRow.procedureName}
                      onChange={(e) => setNewCostRow((prev) => ({ ...prev, procedureName: e.target.value }))}
                      placeholder="e.g. Total Hip Replacement"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Clinical Specialty</label>
                    <select
                      value={newCostRow.specialty}
                      onChange={(e) => setNewCostRow((prev) => ({ ...prev, specialty: e.target.value }))}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    >
                      <option value="Orthopedic Surgery">Orthopedic Surgery</option>
                      <option value="Bariatric Surgery">Bariatric Surgery</option>
                      <option value="Dental Surgery">Dental Surgery</option>
                      <option value="Cosmetic & Plastic Surgery">Cosmetic &amp; Plastic Surgery</option>
                      <option value="Cardiac Surgery">Cardiac Surgery</option>
                      <option value="Oncology">Oncology</option>
                      <option value="IVF & Fertility">IVF &amp; Fertility</option>
                      <option value="General Surgery">General Surgery</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Destination Price ($)</label>
                    <input
                      type="text"
                      value={newCostRow.destinationPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        const num = Number(val.replace(/[^0-9]/g, "")) || 0;
                        const usNum = newCostRow.usUkBenchmarkPriceNum || 10000;
                        const savings = usNum > 0 ? Math.round((1 - num / usNum) * 100) : 70;
                        setNewCostRow((prev) => ({
                          ...prev,
                          destinationPrice: val,
                          destinationPriceNum: num,
                          savingsPercentage: savings > 0 ? savings : 70,
                        }));
                      }}
                      placeholder="e.g. $5,500"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">US/UK Benchmark Price ($)</label>
                    <input
                      type="text"
                      value={newCostRow.usUkBenchmarkPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        const num = Number(val.replace(/[^0-9]/g, "")) || 0;
                        const destNum = newCostRow.destinationPriceNum || 3000;
                        const savings = num > 0 ? Math.round((1 - destNum / num) * 100) : 70;
                        setNewCostRow((prev) => ({
                          ...prev,
                          usUkBenchmarkPrice: val,
                          usUkBenchmarkPriceNum: num,
                          savingsPercentage: savings > 0 ? savings : 70,
                        }));
                      }}
                      placeholder="e.g. $42,000"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Hospital Stay</label>
                    <input
                      type="text"
                      value={newCostRow.hospitalStayDays}
                      onChange={(e) => setNewCostRow((prev) => ({ ...prev, hospitalStayDays: e.target.value }))}
                      placeholder="e.g. 3 - 4 days"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Total Recovery Days</label>
                    <input
                      type="text"
                      value={newCostRow.totalRecoveryDays}
                      onChange={(e) => setNewCostRow((prev) => ({ ...prev, totalRecoveryDays: e.target.value }))}
                      placeholder="e.g. 10 - 14 days"
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Package Inclusions</label>
                    <input
                      type="text"
                      value={newCostRow.inclusiveNote}
                      onChange={(e) => setNewCostRow((prev) => ({ ...prev, inclusiveNote: e.target.value }))}
                      placeholder="Surgeon, hospital stay, tests..."
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-[#007A6C]"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (newCostRow.procedureName.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            costTable: [...(prev.costTable || []), newCostRow],
                          }));
                          setNewCostRow({
                            procedureName: "",
                            specialty: "General Surgery",
                            destinationPrice: "$3,500",
                            destinationPriceNum: 3500,
                            usUkBenchmarkPrice: "$18,000",
                            usUkBenchmarkPriceNum: 18000,
                            savingsPercentage: 80,
                            hospitalStayDays: "2 - 3 days",
                            totalRecoveryDays: "7 - 10 days",
                            inclusiveNote: "Includes surgeon fees, anesthesia, hospital stay, pre-op diagnostics, and medication.",
                          });
                        }
                      }}
                      className="w-full py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-lg transition-colors"
                    >
                      + Add Row ({newCostRow.savingsPercentage}% savings)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Travel, Visa & Before-You-Go Safety Planning */}
          {activeProfileTab === "travel" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Medical Visa, Flights, Insurance &amp; Patient Safety</h2>
                <p className="text-xs text-slate-500">Inbound patient assistance details, flight gateways, MTI coverage, and pre-travel checklists.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Visa Category / Title</label>
                  <input
                    type="text"
                    value={profileFormData.travelInfo?.visaTitle || "e-Medical Visa (e-Med)"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        travelInfo: { ...(prev.travelInfo || {}), visaTitle: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Visa Processing Benchmark</label>
                  <input
                    type="text"
                    value={profileFormData.travelInfo?.visaProcessingDays || "3 - 5 business days"}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        travelInfo: { ...(prev.travelInfo || {}), visaProcessingDays: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Visa Regulations &amp; Companion Policy</label>
                <textarea
                  rows={2}
                  value={profileFormData.travelInfo?.visaDescription || ""}
                  onChange={(e) =>
                    setProfileFormData((prev: any) => ({
                      ...prev,
                      travelInfo: { ...(prev.travelInfo || {}), visaDescription: e.target.value },
                    }))
                  }
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              {/* Documents & Flight Hubs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100">
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-800">Required Visa Documents</label>
                  <div className="space-y-1.5">
                    {(profileFormData.travelInfo?.visaDocumentsNeeded || []).map((doc: string, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs text-slate-700 border border-slate-200">
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#007A6C] shrink-0" />
                          <span>{doc}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              travelInfo: {
                                ...(prev.travelInfo || {}),
                                visaDocumentsNeeded: prev.travelInfo.visaDocumentsNeeded.filter((_: any, i: number) => i !== idx),
                              },
                            }))
                          }
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newVisaDoc}
                      onChange={(e) => setNewVisaDoc(e.target.value)}
                      placeholder="Add visa document..."
                      className="flex-1 text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newVisaDoc.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            travelInfo: {
                              ...(prev.travelInfo || {}),
                              visaDocumentsNeeded: [...(prev.travelInfo?.visaDocumentsNeeded || []), newVisaDoc.trim()],
                            },
                          }));
                          setNewVisaDoc("");
                        }
                      }}
                      className="px-3 py-2 text-xs font-semibold text-white bg-[#007A6C] rounded-xl"
                    >
                      + Doc
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-800">Flight Gateways &amp; Airport Access</label>
                  <div className="space-y-1.5">
                    {(profileFormData.travelInfo?.flightHubs || []).map((hub: string, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs text-slate-700 border border-slate-200">
                        <div className="flex items-center gap-2">
                          <Plane className="w-3.5 h-3.5 text-[#007A6C] shrink-0" />
                          <span>{hub}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              travelInfo: {
                                ...(prev.travelInfo || {}),
                                flightHubs: prev.travelInfo.flightHubs.filter((_: any, i: number) => i !== idx),
                              },
                            }))
                          }
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFlightHub}
                      onChange={(e) => setNewFlightHub(e.target.value)}
                      placeholder="e.g. Cancun Airport (CUN) direct flights..."
                      className="flex-1 text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newFlightHub.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            travelInfo: {
                              ...(prev.travelInfo || {}),
                              flightHubs: [...(prev.travelInfo?.flightHubs || []), newFlightHub.trim()],
                            },
                          }));
                          setNewFlightHub("");
                        }
                      }}
                      className="px-3 py-2 text-xs font-semibold text-white bg-[#007A6C] rounded-xl"
                    >
                      + Gateway
                    </button>
                  </div>
                </div>
              </div>

              {/* Transit & Accommodation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Airport Pickup / Transfers</label>
                  <input
                    type="text"
                    value={profileFormData.travelInfo?.airportPickup || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        travelInfo: { ...(prev.travelInfo || {}), airportPickup: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Companion Accommodation</label>
                  <input
                    type="text"
                    value={profileFormData.travelInfo?.companionAccommodation || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        travelInfo: { ...(prev.travelInfo || {}), companionAccommodation: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Language Assistance</label>
                  <input
                    type="text"
                    value={profileFormData.travelInfo?.languageAssistance || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        travelInfo: { ...(prev.travelInfo || {}), languageAssistance: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Payment &amp; Currency Guidance</label>
                  <input
                    type="text"
                    value={profileFormData.travelInfo?.currencyAndPayments || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({
                        ...prev,
                        travelInfo: { ...(prev.travelInfo || {}), currencyAndPayments: e.target.value },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Before You Go: Safety, Insurance & Continuity */}
              <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                  <HeartHandshake className="w-4 h-4 text-amber-700" />
                  <span>Before You Go: Safety Districts, MTI Insurance &amp; Post-Op Follow-Up</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">Safe Clinic Districts Summary</label>
                    <textarea
                      rows={3}
                      value={profileFormData.safetyAndPlanning?.safetySummary || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          safetyAndPlanning: { ...(prev.safetyAndPlanning || {}), safetySummary: e.target.value },
                        }))
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">Medical Tourism Insurance</label>
                    <textarea
                      rows={3}
                      value={profileFormData.safetyAndPlanning?.medicalTourismInsurance || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          safetyAndPlanning: { ...(prev.safetyAndPlanning || {}), medicalTourismInsurance: e.target.value },
                        }))
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">Recovery &amp; Home Continuity</label>
                    <textarea
                      rows={3}
                      value={profileFormData.safetyAndPlanning?.recoveryAndFollowUp || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          safetyAndPlanning: { ...(prev.safetyAndPlanning || {}), recoveryAndFollowUp: e.target.value },
                        }))
                      }
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Pre-Travel Patient Checklist Items</span>
                  </label>
                  <div className="space-y-1.5">
                    {(profileFormData.safetyAndPlanning?.risksAndConsiderations || []).map((item: string, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-white rounded-lg border border-amber-200 text-xs text-slate-700">
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setProfileFormData((prev: any) => ({
                              ...prev,
                              safetyAndPlanning: {
                                ...(prev.safetyAndPlanning || {}),
                                risksAndConsiderations: (prev.safetyAndPlanning?.risksAndConsiderations || []).filter((_: any, i: number) => i !== idx),
                              },
                            }))
                          }
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newRiskItem}
                      onChange={(e) => setNewRiskItem(e.target.value)}
                      placeholder="Add safety/planning checklist tip..."
                      className="flex-1 text-xs p-2 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newRiskItem.trim()) {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            safetyAndPlanning: {
                              ...(prev.safetyAndPlanning || {}),
                              risksAndConsiderations: [
                                ...(prev.safetyAndPlanning?.risksAndConsiderations || []),
                                newRiskItem.trim(),
                              ],
                            },
                          }));
                          setNewRiskItem("");
                        }
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl"
                    >
                      + Add Tip
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: Verified FAQs (Inline Editable) */}
          {activeProfileTab === "faqs" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Frequently Asked Questions &amp; Schema Markup</h2>
                <p className="text-xs text-slate-500">Manage destination FAQs inline. Also rendered as Google FAQPage Schema.org JSON-LD.</p>
              </div>

              <div className="space-y-3">
                {(profileFormData.faqs || []).map((faq: any, idx: number) => (
                  <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const updated = [...(profileFormData.faqs || [])];
                          updated[idx] = { ...faq, question: e.target.value };
                          setProfileFormData((prev: any) => ({ ...prev, faqs: updated }));
                        }}
                        className="flex-1 font-semibold text-xs text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            faqs: prev.faqs.filter((_: any, i: number) => i !== idx),
                          }));
                        }}
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const updated = [...(profileFormData.faqs || [])];
                        updated[idx] = { ...faq, answer: e.target.value };
                        setProfileFormData((prev: any) => ({ ...prev, faqs: updated }));
                      }}
                      className="w-full text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                ))}

                {/* Add FAQ Box */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Add New FAQ</div>
                  <input
                    type="text"
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    placeholder="Question: e.g. Can I use US health insurance in Mexico?"
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                  />
                  <textarea
                    rows={2}
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    placeholder="Answer: e.g. Most domestic insurance plans exclude planned procedures abroad..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newFaqQ.trim() && newFaqA.trim()) {
                        setProfileFormData((prev: any) => ({
                          ...prev,
                          faqs: [...(prev.faqs || []), { question: newFaqQ.trim(), answer: newFaqA.trim() }],
                        }));
                        setNewFaqQ("");
                        setNewFaqA("");
                      }
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold text-[#007A6C] bg-white border border-[#007A6C]/30 hover:bg-[#007A6C]/5 rounded-xl transition-colors"
                  >
                    + Add FAQ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Action Footer */}
          <div className="flex items-center justify-end gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <button
              type="button"
              onClick={() => setCurrentView("list")}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              {isNewItem ? "Publish Destination" : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* =========================================================================
          VIEW 3: ON-PAGE LANDING CMS SETTINGS (All 6 Sections & SEO)
         ========================================================================= */}
      {currentView === "page-settings" && (
        <form onSubmit={handleSavePageSettings} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentView("list")}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                title="Back to Directory"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  Destinations Landing Page CMS Settings
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage headline copy, hero search bar, top carousel text, mid-grid banners, bottom treatment plan banner, and SEO tags on /destinations.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentView("list")}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl shadow-sm transition-all disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save Landing Page
              </button>
            </div>
          </div>

          {/* Section 1: Hero Banner & Search Bar */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">1. Hero Banner & Search Bar</h2>
              <p className="text-xs text-slate-500">Above-the-fold heading, search bar placeholder, and zero-sales guarantee microcopy.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Headline</label>
                <input
                  type="text"
                  value={pagePayload.headline || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, headline: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subheadline</label>
                <input
                  type="text"
                  value={pagePayload.subheadline || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, subheadline: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Search Placeholder Text</label>
                <input
                  type="text"
                  value={pagePayload.searchPlaceholder || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, searchPlaceholder: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Search Guarantee Microcopy</label>
                <input
                  type="text"
                  value={pagePayload.searchGuaranteeText || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, searchGuaranteeText: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Top Featured Carousel Headings */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">2. Top Destinations Carousel Headings</h2>
              <p className="text-xs text-slate-500">Titles for the top 4 featured destination carousel cards.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Section Title</label>
                <input
                  type="text"
                  value={pagePayload.topDestinationsTitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, topDestinationsTitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Section Subtitle</label>
                <input
                  type="text"
                  value={pagePayload.topDestinationsSubtitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, topDestinationsSubtitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: All Destinations Directory Headings */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">3. All Destinations Directory Headings</h2>
              <p className="text-xs text-slate-500">Titles above the searchable, filterable grid of all destinations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Section Title</label>
                <input
                  type="text"
                  value={pagePayload.allDestinationsTitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, allDestinationsTitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Section Subtitle</label>
                <input
                  type="text"
                  value={pagePayload.allDestinationsSubtitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, allDestinationsSubtitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: "AKEEZO Care Is Absolutely Free" Banner */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">4. Free Care Coordination Banner</h2>
              <p className="text-xs text-slate-500">Banner placed below top carousel reinforcing that patient discovery is 100% free.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Badge Text</label>
                <input
                  type="text"
                  value={pagePayload.freeConsultationBadge || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, freeConsultationBadge: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Banner Title</label>
                <input
                  type="text"
                  value={pagePayload.freeConsultationTitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, freeConsultationTitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Banner Subtitle</label>
                <input
                  type="text"
                  value={pagePayload.freeConsultationSubtitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, freeConsultationSubtitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">CTA Button Text</label>
                <input
                  type="text"
                  value={pagePayload.freeConsultationCtaText || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, freeConsultationCtaText: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Model Image URL</label>
                <input
                  type="text"
                  value={pagePayload.freeConsultationImage || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, freeConsultationImage: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Caption</label>
                <input
                  type="text"
                  value={pagePayload.freeConsultationCaption || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, freeConsultationCaption: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Mid-Grid Confident Healthcare Banner */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">5. Mid-Grid Healthcare Decisions Banner</h2>
              <p className="text-xs text-slate-500">Embedded within the directory grid after the initial set of destination cards.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Banner Title</label>
                <input
                  type="text"
                  value={pagePayload.confidentHealthcareTitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, confidentHealthcareTitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={pagePayload.confidentHealthcareSubtitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, confidentHealthcareSubtitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">CTA Text</label>
                <input
                  type="text"
                  value={pagePayload.confidentHealthcareCtaText || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, confidentHealthcareCtaText: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={pagePayload.confidentHealthcareImage || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, confidentHealthcareImage: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 6: Bottom Treatment Plan Banner */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">6. Bottom Plan Your Treatment Abroad Banner</h2>
              <p className="text-xs text-slate-500">Bottom call-to-action banner coordinating quotes and treatment plans.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Banner Title</label>
                <input
                  type="text"
                  value={pagePayload.planAbroadTitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, planAbroadTitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={pagePayload.planAbroadSubtitle || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, planAbroadSubtitle: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Primary CTA Text</label>
                <input
                  type="text"
                  value={pagePayload.planAbroadPrimaryCta || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, planAbroadPrimaryCta: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Secondary CTA Text (WhatsApp)</label>
                <input
                  type="text"
                  value={pagePayload.planAbroadSecondaryCta || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, planAbroadSecondaryCta: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={pagePayload.planAbroadImage || ""}
                  onChange={(e) => setPagePayload((prev) => ({ ...prev, planAbroadImage: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 7: SEO Metadata */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">7. SEO & Social Meta Tags</h2>
              <p className="text-xs text-slate-500">Search engine title, meta description, and robots indexing directives for /destinations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={pageSeo.title || ""}
                  onChange={(e) => setPageSeo((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Premier Medical Tourism Destinations | Save up to 85% | AKEEZO"
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Canonical Path</label>
                <input
                  type="text"
                  value={pageSeo.canonicalPath || "/destinations"}
                  onChange={(e) => setPageSeo((prev) => ({ ...prev, canonicalPath: e.target.value }))}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={pageSeo.description || ""}
                  onChange={(e) => setPageSeo((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Explore top accredited global medical tourism destinations and Indian healthcare hub cities..."
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Bottom Action Footer */}
          <div className="flex items-center justify-end gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <button
              type="button"
              onClick={() => setCurrentView("list")}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save Landing Page
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
