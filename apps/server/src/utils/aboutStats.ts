import mongoose from "mongoose";
import { ALL_DESTINATIONS, type AboutStats } from "@akeezo/contracts";
import {
  Page,
  ContentRevision,
  HospitalModel,
  DoctorModel,
  CommunityThreadModel,
} from "../db/models/index.js";
import { SEED_HOSPITALS, SEED_DOCTORS, SEED_ABOUT_PAYLOAD } from "../seeds/pageCmsSeedData.js";

export interface LiveAboutStatsSnapshot {
  hospitalsCount: number;
  doctorsCount: number;
  countriesCount: number;
  googleRating: string;
  trustScore: string;
}

async function getPublishedOrDraftList(slug: string, key: string): Promise<any[] | null> {
  if (mongoose.connection.readyState !== 1) return null;
  try {
    const page = await Page.findOne({ slug, locale: "en" }).lean();
    if (!page) return null;
    const revId = page.publishedRevisionId || page.draftRevisionId;
    if (!revId) return null;
    const rev = await ContentRevision.findById(revId).lean();
    const list = (rev?.payload as Record<string, any> | undefined)?.[key];
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}

/**
 * Computes real-time counts and ratings from active MongoDB collections and Page CMS revisions.
 */
export async function computeLiveDirectoryStats(): Promise<LiveAboutStatsSnapshot> {
  const [cmsHospitals, cmsDoctors, cmsDestinations, dbHospitals, dbDoctors, storyRatings] =
    await Promise.all([
      getPublishedOrDraftList("hospitals", "hospitals"),
      getPublishedOrDraftList("doctors", "doctors"),
      getPublishedOrDraftList("destinations", "destinations"),
      mongoose.connection.readyState === 1
        ? HospitalModel.find({ status: "active" }).select("name city").lean().catch(() => [])
        : Promise.resolve([]),
      mongoose.connection.readyState === 1
        ? DoctorModel.find({ status: "active" }).select("name").lean().catch(() => [])
        : Promise.resolve([]),
      mongoose.connection.readyState === 1
        ? CommunityThreadModel.find({
            isStory: true,
            moderationStatus: { $ne: "rejected" },
            "storyDetails.rating": { $gte: 1, $lte: 5 },
          })
            .select("storyDetails.rating")
            .lean()
            .catch(() => [])
        : Promise.resolve([]),
    ]);

  const activeCmsHospitals = (cmsHospitals ?? SEED_HOSPITALS).filter((h: any) => h?.active !== false);
  const hospitalNames = new Set<string>();
  for (const h of activeCmsHospitals) {
    if (h?.name) hospitalNames.add(String(h.name).trim().toLowerCase());
  }
  for (const h of dbHospitals) {
    if ((h as any)?.name) hospitalNames.add(String((h as any).name).trim().toLowerCase());
  }

  const activeCmsDoctors = (cmsDoctors ?? SEED_DOCTORS).filter((d: any) => d?.active !== false);
  const doctorNames = new Set<string>();
  for (const d of activeCmsDoctors) {
    if (d?.name) doctorNames.add(String(d.name).trim().toLowerCase());
  }
  for (const d of dbDoctors) {
    if ((d as any)?.name) doctorNames.add(String((d as any).name).trim().toLowerCase());
  }

  const activeDestinations = (cmsDestinations ?? ALL_DESTINATIONS).filter(
    (d: any) => d?.active !== false
  );
  const countryNames = new Set<string>();
  for (const dest of activeDestinations) {
    const country = dest?.country || dest?.name;
    if (country) countryNames.add(String(country).trim().toLowerCase());
  }
  for (const h of activeCmsHospitals) {
    if (h?.country) countryNames.add(String(h.country).trim().toLowerCase());
  }
  for (const d of activeCmsDoctors) {
    if (d?.country) countryNames.add(String(d.country).trim().toLowerCase());
  }

  // Average doctor rating for customer satisfaction benchmark if available
  const numericDocRatings = activeCmsDoctors
    .map((d: any) => Number(d?.rating))
    .filter((r: number) => Number.isFinite(r) && r >= 1 && r <= 5);
  const googleRating =
    numericDocRatings.length > 0
      ? (numericDocRatings.reduce((acc: number, r: number) => acc + r, 0) / numericDocRatings.length).toFixed(1)
      : "4.8";

  const numericStoryRatings = storyRatings
    .map((t: any) => Number(t?.storyDetails?.rating))
    .filter((r: number) => Number.isFinite(r) && r >= 1 && r <= 5);
  const trustScore =
    numericStoryRatings.length > 0
      ? (numericStoryRatings.reduce((acc: number, r: number) => acc + r, 0) / numericStoryRatings.length).toFixed(1)
      : "4.2";

  return {
    hospitalsCount: hospitalNames.size,
    doctorsCount: doctorNames.size,
    countriesCount: countryNames.size,
    googleRating,
    trustScore,
  };
}

/**
 * Merges persisted Admin CMS About stats with real live counts when syncWithRealData is enabled.
 */
export async function resolveAboutStats(
  storedStats?: Partial<AboutStats> & Record<string, any>
): Promise<{ stats: AboutStats; liveStats: LiveAboutStatsSnapshot }> {
  const liveStats = await computeLiveDirectoryStats();
  const baseDefaults = SEED_ABOUT_PAYLOAD.stats;
  const merged = {
    ...baseDefaults,
    ...(storedStats || {}),
  };

  const syncWithRealData = merged.syncWithRealData !== false;

  const stats: AboutStats = {
    syncWithRealData,
    hospitals: syncWithRealData
      ? String(liveStats.hospitalsCount)
      : merged.hospitals || String(liveStats.hospitalsCount),
    doctors: syncWithRealData
      ? String(liveStats.doctorsCount)
      : merged.doctors || String(liveStats.doctorsCount),
    countries: syncWithRealData
      ? String(liveStats.countriesCount)
      : merged.countries || String(liveStats.countriesCount),
    googleRating: storedStats?.googleRating || (syncWithRealData ? liveStats.googleRating : baseDefaults.googleRating),
    googleReviewUrl: merged.googleReviewUrl || baseDefaults.googleReviewUrl,
    trustScore: storedStats?.trustScore || (syncWithRealData ? liveStats.trustScore : baseDefaults.trustScore),
    trustpilotUrl: merged.trustpilotUrl || baseDefaults.trustpilotUrl,
    patientsCoordinated: merged.patientsCoordinated || baseDefaults.patientsCoordinated,
    partnerHospitals: syncWithRealData
      ? String(liveStats.hospitalsCount)
      : merged.partnerHospitals || baseDefaults.partnerHospitals,
    satisfactionRate: merged.satisfactionRate || baseDefaults.satisfactionRate,
    countriesServed: syncWithRealData
      ? String(liveStats.countriesCount)
      : merged.countriesServed || baseDefaults.countriesServed,
  };

  return { stats, liveStats };
}
