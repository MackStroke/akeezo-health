import React, { useState, useMemo } from "react";
import type { PublicRouteResponseDTO, CommunityThread } from "@akeezo/contracts";
import {
  Search,
  MessageSquare,
  Stethoscope,
  FileCheck,
  HelpCircle,
  TrendingUp,
  ChevronRight,
  Calendar,
  Building2,
  BookOpen,
} from "lucide-react";
import { SiteHeader } from "../components/SiteHeader.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { CommunityThreadCard } from "../components/CommunityThreadCard.js";
import { AskCommunityModal } from "../components/AskCommunityModal.js";
import { ShareStoryModal } from "../components/ShareStoryModal.js";
import { CURATED_COMMUNITY_THREADS } from "../data/communityData.js";

export interface CommunityTemplateProps {
  data: PublicRouteResponseDTO;
}

const CATEGORIES = [
  "All Topics",
  "Cosmetic & Plastic Surgery",
  "IVF & Fertility Treatment",
  "Hair Transplant",
  "Dental Care",
  "Orthopedics & Spine",
  "Bariatric & Weight Loss",
  "Cardiac & Oncology",
  "Travel, Visa & Logistics",
];

const FEATURED_DOCTORS = [
  {
    name: "Dr. Chokchai Amornpiwat",
    specialty: "Plastic & Reconstructive Surgery",
    hospital: "Yanhee International Hospital, Bangkok",
    image: "/uploads/doctors/doctor-2220.jpg",
    slug: "chokchai-amornpiwat",
  },
  {
    name: "Prof. Dr. Semra Kahraman",
    specialty: "Reproductive Endocrinology & IVF",
    hospital: "Memorial Şişli Hospital, Istanbul",
    image: "/uploads/doctors/doctor-3797.jpg",
    slug: "semra-kahraman",
  },
  {
    name: "Dr. Naresh Trehan",
    specialty: "Cardiovascular & Thoracic Surgery",
    hospital: "Medanta The Medicity, Gurugram",
    image: "/uploads/doctors/doctor-14660.jpg",
    slug: "naresh-trehan",
  },
];

export const CommunityTemplate: React.FC<CommunityTemplateProps> = ({ data }) => {
  const { siteSettings } = data;
  const payload = (data.payload as any) || {};

  const initialThreads: CommunityThread[] = useMemo(() => {
    if (payload.threads && Array.isArray(payload.threads) && payload.threads.length > 0) {
      return payload.threads;
    }
    return CURATED_COMMUNITY_THREADS;
  }, [payload.threads]);

  const [threads, setThreads] = useState<CommunityThread[]>(initialThreads);
  const [selectedCategory, setSelectedCategory] = useState("All Topics");
  const [activeTab, setActiveTab] = useState<"trending" | "doctor_answered" | "stories" | "recent">("trending");
  const [searchQuery, setSearchQuery] = useState("");

  const [isAskModalOpen, setIsAskModalOpen] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);

  const publishedThreads = useMemo(
    () => threads.filter((t) => t.status === "published"),
    [threads]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set("All Topics", publishedThreads.length);
    for (const cat of CATEGORIES.slice(1)) {
      counts.set(
        cat,
        publishedThreads.filter((t) => t.category === cat).length
      );
    }
    return counts;
  }, [publishedThreads]);

  const liveCounts = useMemo(() => {
    const doctorAnswers = publishedThreads.filter((t) => t.isDoctorAnswered).length;
    const stories = publishedThreads.filter((t) => t.isStory).length;
    return {
      total: publishedThreads.length,
      doctorAnswers,
      stories,
    };
  }, [publishedThreads]);

  const filteredThreads = useMemo(() => {
    let result = [...publishedThreads];

    if (selectedCategory !== "All Topics") {
      result = result.filter((t) => t.category === selectedCategory);
    }

    if (activeTab === "doctor_answered") {
      result = result.filter((t) => t.isDoctorAnswered);
    } else if (activeTab === "stories") {
      result = result.filter((t) => t.isStory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.content.toLowerCase().includes(q) ||
          (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(q))) ||
          t.category.toLowerCase().includes(q) ||
          t.author.country.toLowerCase().includes(q)
      );
    }

    if (activeTab === "recent") {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      result.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) || b.upvotes - a.upvotes);
    }

    return result;
  }, [publishedThreads, selectedCategory, activeTab, searchQuery]);

  const handleThreadCreated = (newThread: CommunityThread) => {
    setThreads((prev) => [newThread, ...prev]);
  };

  return (
    <div className="min-h-screen bg-surface-muted font-sans text-ink selection:bg-surface-teal selection:text-action flex flex-col">
      <SiteHeader siteSettings={siteSettings} activePath="/community" />

      {/* Editorial Forum Header Band */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-[1324px] mx-auto px-4 md:px-10 py-8 sm:py-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-ink-muted mb-5">
            <a href="/" className="hover:text-action transition-colors">
              Home
            </a>
            <ChevronRight className="size-3.5 text-ink-muted/70 shrink-0" />
            <span className="text-ink font-semibold">Ask Akeezo Community</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            {/* Title, clinical description & search */}
            <div className="lg:col-span-8 space-y-4">
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-[34px] font-bold tracking-tight text-ink leading-tight">
                  Medical Travel Q&amp;A &amp; Real Patient Stories
                </h1>
                <p className="mt-2 text-sm sm:text-[15px] text-ink-muted max-w-2xl leading-relaxed">
                  Verified clinical answers from accredited surgeons alongside patient-reported surgical costs, recovery timelines, and hospital experiences.
                </p>
              </div>

              {/* Search Bar */}
              <div className="max-w-2xl">
                <div className="flex items-center bg-surface-muted border border-border rounded-xl focus-within:bg-surface focus-within:border-action transition-colors p-1 pl-3.5">
                  <Search className="size-4 text-ink-muted shrink-0 mr-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search procedures, hospitals, recovery timelines, or countries..."
                    className="w-full text-xs sm:text-sm text-ink outline-none bg-transparent placeholder:text-ink-muted/70 py-1.5"
                    aria-label="Search community discussions"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="px-2.5 text-xs text-ink-muted hover:text-ink font-semibold cursor-pointer shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Live Forum Ledger & Actions */}
            <div className="lg:col-span-4 space-y-3.5">
              <div className="grid grid-cols-3 divide-x divide-border border border-border rounded-xl bg-surface-muted/60 text-xs">
                <div className="p-3">
                  <div className="text-base sm:text-lg font-bold text-ink tabular-nums">
                    {liveCounts.total}
                  </div>
                  <div className="text-[11px] text-ink-muted">Discussions</div>
                </div>
                <div className="p-3">
                  <div className="text-base sm:text-lg font-bold text-action tabular-nums">
                    {liveCounts.doctorAnswers}
                  </div>
                  <div className="text-[11px] text-ink-muted">Doctor Answers</div>
                </div>
                <div className="p-3">
                  <div className="text-base sm:text-lg font-bold text-ink tabular-nums">
                    {liveCounts.stories}
                  </div>
                  <div className="text-[11px] text-ink-muted">Patient Stories</div>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAskModalOpen(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-action hover:bg-action-hover text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  <HelpCircle className="size-4 shrink-0" />
                  <span>Ask a Question</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsStoryModalOpen(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-muted border border-border hover:border-action text-ink font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  <BookOpen className="size-4 shrink-0 text-brand-orange-alt" />
                  <span>Share Your Journey</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-[1324px] mx-auto px-4 md:px-10 py-8 flex-1 w-full">
        {/* Mobile/Tablet Category Strip */}
        <div className="lg:hidden mb-5 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-2 min-w-max">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts.get(cat) ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-action text-white"
                      : "bg-surface hover:bg-surface-teal text-ink border border-border"
                  }`}
                >
                  {cat} <span className="opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout Grid: Discussions List & Clinical Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: View Mode Tabs & Discussion Cards (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* View Mode Tabs Bar */}
            <div className="bg-surface rounded-xl border border-border p-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("trending")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "trending"
                      ? "bg-surface-teal text-action border border-border-teal"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <TrendingUp className="size-3.5" />
                  <span>Trending</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("doctor_answered")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "doctor_answered"
                      ? "bg-surface-teal text-action border border-border-teal"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Stethoscope className="size-3.5" />
                  <span>Doctor Answered</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("stories")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "stories"
                      ? "bg-surface-teal text-action border border-border-teal"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <BookOpen className="size-3.5 text-brand-orange-alt" />
                  <span>Patient Stories</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("recent")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "recent"
                      ? "bg-surface-teal text-action border border-border-teal"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Calendar className="size-3.5" />
                  <span>Recent</span>
                </button>
              </div>

              <span className="text-xs text-ink-muted px-2.5 tabular-nums">
                Showing <strong className="text-ink">{filteredThreads.length}</strong>{" "}
                {filteredThreads.length === 1 ? "discussion" : "discussions"}
                {selectedCategory !== "All Topics" ? ` in ${selectedCategory}` : ""}
              </span>
            </div>

            {/* Discussions Feed */}
            {filteredThreads.length === 0 ? (
              <div className="bg-surface rounded-xl border border-border p-10 text-center space-y-3">
                <div className="size-12 rounded-xl bg-surface-teal text-action mx-auto flex items-center justify-center border border-border-teal">
                  <MessageSquare className="size-6" />
                </div>
                <h3 className="text-base font-bold text-ink">No discussions match your filter</h3>
                <p className="text-xs text-ink-muted max-w-sm mx-auto">
                  Start the conversation in {selectedCategory} or reset your search filters to view all discussions.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("All Topics");
                      setSearchQuery("");
                      setActiveTab("trending");
                    }}
                    className="px-4 py-2 rounded-lg border border-border text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAskModalOpen(true)}
                    className="px-4 py-2 rounded-lg bg-action text-white text-xs font-semibold hover:bg-action-hover cursor-pointer"
                  >
                    Ask a Question
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredThreads.map((thread) => (
                  <CommunityThreadCard key={thread.id || thread.slug || (thread as any)._id} thread={thread} />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Structured Forum Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[124px] lg:self-start lg:max-h-[calc(100vh-8.5rem)] lg:overflow-y-auto lg:pr-1">
            {/* Specialty Topics Index (Desktop) */}
            <div className="hidden lg:block bg-surface rounded-xl border border-border p-5">
              <h2 className="text-sm font-bold text-ink mb-3">
                Browse by Specialty
              </h2>
              <nav aria-label="Community topic categories" className="space-y-1">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  const count = categoryCounts.get(cat) ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-surface-teal text-action font-semibold border border-border-teal"
                          : "text-ink-muted hover:text-ink hover:bg-surface-muted font-medium"
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      <span className="tabular-nums text-[11px] opacity-80">{count}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Featured Answering Doctors */}
            <div className="bg-surface rounded-xl border border-border p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Stethoscope className="size-4 text-action" />
                  <span>Answering Specialists</span>
                </h2>
                <a
                  href="/doctors"
                  className="text-xs font-semibold text-action hover:underline inline-flex items-center gap-0.5"
                >
                  <span>Directory</span>
                  <ChevronRight className="size-3.5" />
                </a>
              </div>

              <div className="divide-y divide-border/80">
                {FEATURED_DOCTORS.map((doc) => (
                  <div key={doc.slug} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
                    <img
                      src={doc.image}
                      alt={doc.name}
                      className="size-11 rounded-full object-cover object-top border border-border shrink-0"
                      loading="lazy"
                    />
                    <div className="text-xs flex-1 min-w-0">
                      <a
                        href={`/doctors/${doc.slug}`}
                        className="font-semibold text-ink hover:text-action block truncate"
                      >
                        {doc.name}
                      </a>
                      <p className="text-[11px] text-ink-muted truncate">{doc.specialty}</p>
                      <p className="text-[11px] text-ink-muted/80 truncate">{doc.hospital}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hospital Pricing & Opinion Bridge */}
            <div className="bg-surface rounded-xl border border-border p-5 space-y-3">
              <div className="flex items-center gap-2 text-ink font-bold text-sm">
                <Building2 className="size-4 text-brand-orange-alt" />
                <span>Direct Hospital Estimates</span>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">
                Compare itemized package rates from{" "}
                <strong className="text-ink">Yanhee Hospital</strong>,{" "}
                <strong className="text-ink">Memorial Şişli</strong>, and{" "}
                <strong className="text-ink">Medanta The Medicity</strong>.
              </p>
              <div className="pt-1 flex flex-col gap-2">
                <a
                  href="/hospitals/yanhee-international-hospital#surgeries"
                  className="inline-flex items-center justify-between px-3 py-2.5 rounded-lg bg-surface-muted border border-border text-xs font-semibold text-ink hover:border-action hover:text-action transition-colors"
                >
                  <span>Yanhee Hospital Surgeries</span>
                  <span className="text-[11px] font-bold text-action">Save up to 76%</span>
                </a>
                <a
                  href="/#opinion"
                  className="inline-flex items-center justify-center gap-1.5 bg-brand-orange-alt hover:bg-brand-orange text-white font-semibold text-xs py-2.5 rounded-xl transition-colors"
                >
                  <span>Get Free Hospital Second Opinion</span>
                  <ChevronRight className="size-3.5" />
                </a>
              </div>
            </div>

            {/* Medical Disclaimer & DPDP Policy */}
            <div className="bg-surface rounded-xl border border-border p-5 text-xs space-y-2 text-ink-muted">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <FileCheck className="size-4 text-action" />
                <span>Clinical Moderation &amp; DPDP Policy</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Akeezo Community discussions provide peer experiences and educational information, not a formal diagnosis. Always consult an accredited specialist before scheduling surgery. Patient data handling follows the DPDP Act 2023.
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* Modals */}
      <AskCommunityModal
        isOpen={isAskModalOpen}
        onClose={() => setIsAskModalOpen(false)}
        onThreadCreated={handleThreadCreated}
      />

      <ShareStoryModal
        isOpen={isStoryModalOpen}
        onClose={() => setIsStoryModalOpen(false)}
        onStoryCreated={handleThreadCreated}
      />

      <SiteFooter siteSettings={siteSettings} />
    </div>
  );
};
