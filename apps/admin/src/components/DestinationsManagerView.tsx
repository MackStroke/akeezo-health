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
  Briefcase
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
  type DestinationCardItem,
  type DestinationLandingPayload,
  type DestinationProcedureCost,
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

  // New FAQ Builder inside Tab 5
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  // New Why Choose Builder inside Tab 2
  const [newWhyTitle, setNewWhyTitle] = useState("");
  const [newWhyDesc, setNewWhyDesc] = useState("");
  const [newWhyIcon, setNewWhyIcon] = useState("ShieldCheck");

  // Procedure Tag Input inside Tab 2
  const [newProcedureTag, setNewProcedureTag] = useState("");

  // Visa Document Input inside Tab 3
  const [newVisaDoc, setNewVisaDoc] = useState("");

  // 1. Fetch Page and Destinations Data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/pages/destinations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      const payload = json.data?.payload || {};
      const fetchedItems: DestinationCardItem[] = Array.isArray(payload.destinations) && payload.destinations.length > 0
        ? payload.destinations
        : ALL_DESTINATIONS;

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

  // Open Destination Editor Modal / View
  const handleOpenEdit = (item: DestinationCardItem) => {
    setEditingItem(item);
    setIsNewItem(false);
    setProfileFormData({
      ...EMPTY_DESTINATION_FORM,
      ...item,
      whyChoosePoints: item.whyChoosePoints || EMPTY_DESTINATION_FORM.whyChoosePoints,
      travelInfo: { ...EMPTY_DESTINATION_FORM.travelInfo, ...(item.travelInfo || {}) },
      costTable: item.costTable || EMPTY_DESTINATION_FORM.costTable,
      faqs: item.faqs || EMPTY_DESTINATION_FORM.faqs,
      metrics: { ...EMPTY_DESTINATION_FORM.metrics, ...(item.metrics || {}) },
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

          {/* 5 Tab Selector Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveProfileTab("basic")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "basic"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              1. Core Identity & Geography
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("clinical")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "clinical"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              2. Clinical Scope & Metrics
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("travel")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "travel"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              3. Travel & Inbound Logistics
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("pricing")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "pricing"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              4. Real Cost Comparison Table
            </button>

            <button
              type="button"
              onClick={() => setActiveProfileTab("faqs")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl transition-all shrink-0 ${
                activeProfileTab === "faqs"
                  ? "bg-[#007A6C] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              5. Verified FAQs & Overview
            </button>
          </div>

          {/* TAB 1: Core Identification & Geography */}
          {activeProfileTab === "basic" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Core Identity, URL Slug & Visuals</h2>
                <p className="text-xs text-slate-500">Essential identifiers used in cards, navigation pills, and URL routing.</p>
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
                    placeholder="e.g. Turkey or Bengaluru"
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
                    placeholder="e.g. turkey or bengaluru"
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
                    placeholder="e.g. Turkey or India"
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
                    <option value="Europe & Middle East">Europe & Middle East</option>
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
                    placeholder="e.g. 🇹🇷 or 🇮🇳"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Image URL & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Card / Hero Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={profileFormData.image || ""}
                      onChange={(e) =>
                        setProfileFormData((prev: any) => ({ ...prev, image: e.target.value }))
                      }
                      placeholder="/uploads/destinations/turkey.jpg"
                      className="flex-1 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none font-mono"
                    />
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <img
                        src={profileFormData.image}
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
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tagline / Punchline</label>
                  <input
                    type="text"
                    value={profileFormData.tagline || ""}
                    onChange={(e) =>
                      setProfileFormData((prev: any) => ({ ...prev, tagline: e.target.value }))
                    }
                    placeholder="e.g. The global capital for hair restoration and cosmetic surgery"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">City Highlights / Clinical Clusters</label>
                <input
                  type="text"
                  value={profileFormData.cityHighlights || ""}
                  onChange={(e) =>
                    setProfileFormData((prev: any) => ({ ...prev, cityHighlights: e.target.value }))
                  }
                  placeholder="e.g. Istanbul, Antalya, Izmir, Ankara"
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

          {/* TAB 2: Clinical Scope & Metrics */}
          {activeProfileTab === "clinical" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Clinical Scope, Accreditations & Key Metrics</h2>
                <p className="text-xs text-slate-500">Numbers displayed in summary metric cards and popular medical procedures.</p>
              </div>

              {/* 4 Metric Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                          accreditedHospitalsCount: `${e.target.value}+`,
                        },
                      }))
                    }
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Average Savings Percentage (%)</label>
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
                    placeholder="e.g. 1.4M+ or 500,000+"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Visa Processing Days</label>
                  <input
                    type="text"
                    value={profileFormData.visaProcessingDays || "3 - 5 days"}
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
                    placeholder="e.g. 2 - 4 days"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#007A6C] outline-none"
                  />
                </div>
              </div>

              {/* Popular Procedures Tag Manager */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">
                  Popular Medical Procedures (Tags)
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
                    placeholder="Type procedure name and press Add (e.g. Hair Transplant)..."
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

              {/* Why Choose Destination Bullet Points */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    Why Choose Points (Key Clinical Advantages)
                  </label>
                </div>

                <div className="space-y-3">
                  {(profileFormData.whyChoosePoints || []).map((pt: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#007A6C]" />
                          <span>{pt.title}</span>
                        </div>
                        <p className="text-xs text-slate-600">{pt.description}</p>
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newWhyTitle}
                      onChange={(e) => setNewWhyTitle(e.target.value)}
                      placeholder="Title: e.g. JCI & NABH Accreditation"
                      className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
                    <input
                      type="text"
                      value={newWhyDesc}
                      onChange={(e) => setNewWhyDesc(e.target.value)}
                      placeholder="Description: e.g. Hospitals meet stringent Western standards..."
                      className="text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                    />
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

          {/* TAB 3: Travel & Inbound Logistics */}
          {activeProfileTab === "travel" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Medical Visa, Flights & Logistics</h2>
                <p className="text-xs text-slate-500">Inbound patient assistance details: medical visas, transit, hotels, and language.</p>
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Visa Regulations & Companion Policy</label>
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

              {/* Documents Required Checklist */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">Required Visa Documents</label>
                <div className="space-y-1.5">
                  {(profileFormData.travelInfo?.visaDocumentsNeeded || []).map((doc: string, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs text-slate-700 border border-slate-200"
                    >
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#007A6C]" />
                        <span>{doc}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            travelInfo: {
                              ...(prev.travelInfo || {}),
                              visaDocumentsNeeded: prev.travelInfo.visaDocumentsNeeded.filter((_: any, i: number) => i !== idx),
                            },
                          }));
                        }}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    value={newVisaDoc}
                    onChange={(e) => setNewVisaDoc(e.target.value)}
                    placeholder="e.g. Valid passport with 6 months validity..."
                    className="flex-1 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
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
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#007A6C] hover:bg-[#00665a] rounded-xl"
                  >
                    + Add Doc
                  </button>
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
                  <label className="block text-xs font-medium text-slate-700 mb-1">Payment & Currency Guidance</label>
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
            </div>
          )}

          {/* TAB 4: Real Cost Comparison Table */}
          {activeProfileTab === "pricing" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Procedure Price Benchmarks & Savings Table</h2>
                <p className="text-xs text-slate-500">
                  Transparent cost comparisons displayed on the destination detail page comparing this hub against US/UK private benchmarks.
                </p>
              </div>

              {/* Table of Existing Cost Items */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Procedure</th>
                      <th className="py-2.5 px-3">Specialty</th>
                      <th className="py-2.5 px-3">Destination Cost</th>
                      <th className="py-2.5 px-3">US/UK Benchmark</th>
                      <th className="py-2.5 px-3">Savings</th>
                      <th className="py-2.5 px-3">Hospital Stay</th>
                      <th className="py-2.5 px-3">Recovery</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(profileFormData.costTable || []).map((row: DestinationProcedureCost, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{row.procedureName}</td>
                        <td className="py-2.5 px-3 text-slate-600">{row.specialty}</td>
                        <td className="py-2.5 px-3 font-bold text-[#007A6C]">{row.destinationPrice}</td>
                        <td className="py-2.5 px-3 text-slate-500 line-through">{row.usUkBenchmarkPrice}</td>
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                            {row.savingsPercentage}%
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{row.hospitalStayDays}</td>
                        <td className="py-2.5 px-3 text-slate-600">{row.totalRecoveryDays}</td>
                        <td className="py-2.5 px-3 text-right">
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
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Cardiac Surgery">Cardiac Surgery</option>
                      <option value="Oncology">Oncology</option>
                      <option value="Cosmetic & Plastic">Cosmetic & Plastic</option>
                      <option value="Dental Surgery">Dental Surgery</option>
                      <option value="Bariatric Surgery">Bariatric Surgery</option>
                      <option value="IVF & Fertility">IVF & Fertility</option>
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                      + Add Procedure Row ({newCostRow.savingsPercentage}% savings)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Verified FAQs & Media */}
          {activeProfileTab === "faqs" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">Destination FAQs & Narrative Overview</h2>
                <p className="text-xs text-slate-500">Patient questions and rich markdown narrative for clinical guidance.</p>
              </div>

              {/* FAQs List */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-800">Frequently Asked Questions</label>
                {(profileFormData.faqs || []).map((faq: any, idx: number) => (
                  <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-semibold text-xs text-slate-900">{faq.question}</div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileFormData((prev: any) => ({
                            ...prev,
                            faqs: prev.faqs.filter((_: any, i: number) => i !== idx),
                          }));
                        }}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600">{faq.answer}</p>
                  </div>
                ))}

                {/* Add FAQ Box */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Add New FAQ</div>
                  <input
                    type="text"
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    placeholder="Question: e.g. Do treating doctors in this destination speak English?"
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#007A6C]"
                  />
                  <textarea
                    rows={2}
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    placeholder="Answer: e.g. Yes, all primary surgeons and specialists speak fluent English..."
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

              {/* Overview Markdown */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">
                  Comprehensive Overview (Markdown Narrative)
                </label>
                <textarea
                  rows={6}
                  value={profileFormData.overviewMarkdown || ""}
                  onChange={(e) =>
                    setProfileFormData((prev: any) => ({ ...prev, overviewMarkdown: e.target.value }))
                  }
                  placeholder="Detailed narrative describing the healthcare infrastructure, government clinical accreditations, international patient lounges, and specialty strengths..."
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-[#007A6C] font-mono"
                />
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
