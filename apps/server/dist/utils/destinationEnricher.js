import mongoose from "mongoose";
import { Page, ContentRevision } from "../db/models/index.js";
import { getDestinationDetail, } from "@akeezo/contracts";
function matchesDestinationLocation(value, destinationName, destinationCountry) {
    if (!value)
        return false;
    const target = value.toLowerCase().trim();
    const dName = destinationName.toLowerCase().trim();
    const dCountry = destinationCountry.toLowerCase().trim();
    return (target === dName ||
        target === dCountry ||
        target.includes(dName) ||
        target.includes(dCountry) ||
        dName.includes(target) ||
        dCountry.includes(target));
}
async function getPublishedRevisionPayload(slug) {
    if (mongoose.connection.readyState !== 1)
        return undefined;
    try {
        const page = await Page.findOne({ slug, locale: "en" }).lean();
        if (!page)
            return undefined;
        const revId = page.publishedRevisionId || page.draftRevisionId;
        if (!revId)
            return undefined;
        const rev = await ContentRevision.findById(revId).lean();
        return rev?.payload || undefined;
    }
    catch {
        return undefined;
    }
}
/**
 * Resolves a destination detail record and hydrates matching directory hospitals/doctors
 * from MongoDB CMS when the destination does not already pin custom cards.
 */
export async function resolveEnrichedDestinationDetail(slug, fallbackDestinations) {
    const destination = getDestinationDetail(slug, fallbackDestinations);
    if (!destination)
        return undefined;
    const needsHospitals = !destination.hospitals || destination.hospitals.length === 0;
    const needsDoctors = !destination.doctors || destination.doctors.length === 0;
    if (!needsHospitals && !needsDoctors) {
        return destination;
    }
    let hospitals = destination.hospitals || [];
    let doctors = destination.doctors || [];
    if (needsHospitals) {
        const hospPayload = await getPublishedRevisionPayload("hospitals");
        const rawHospitals = Array.isArray(hospPayload?.hospitals) ? hospPayload.hospitals : [];
        const matched = rawHospitals
            .filter((h) => h.active !== false &&
            (matchesDestinationLocation(h.country, destination.name, destination.country) ||
                matchesDestinationLocation(h.city, destination.name, destination.country) ||
                matchesDestinationLocation(h.location, destination.name, destination.country)))
            .slice(0, 8)
            .map((h) => ({
            id: String(h.id || h.slug || h.name),
            name: h.name,
            slug: h.slug || String(h.id || h.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            city: h.city || h.location || destination.name,
            country: h.country || destination.country,
            image: h.image || "/uploads/hospitals/hospital-default.jpg",
            rating: Number(h.rating) || 4.9,
            accreditations: Array.isArray(h.accreditations) && h.accreditations.length > 0 ? h.accreditations : ["JCI", "NABH"],
            specialties: Array.isArray(h.specialties) && h.specialties.length > 0 ? h.specialties : ["Multi-Specialty Care"],
            bedsCount: Number(h.bedsCount) || 500,
            rankBadge: h.accreditationText || h.rankBadge || "Accredited Quaternary Center",
        }));
        if (matched.length > 0) {
            hospitals = matched;
        }
    }
    if (needsDoctors) {
        const docPayload = await getPublishedRevisionPayload("doctors");
        const rawDoctors = Array.isArray(docPayload?.doctors) ? docPayload.doctors : [];
        const hospitalNames = new Set(hospitals.map((h) => h.name.toLowerCase()));
        const matched = rawDoctors
            .filter((d) => {
            if (d.active === false)
                return false;
            if (matchesDestinationLocation(d.country, destination.name, destination.country))
                return true;
            if (matchesDestinationLocation(d.city, destination.name, destination.country))
                return true;
            if (d.hospital && hospitalNames.has(String(d.hospital).toLowerCase()))
                return true;
            return false;
        })
            .slice(0, 8)
            .map((d) => ({
            id: String(d.id || d.slug || d.name),
            name: d.name,
            slug: d.slug || String(d.id || d.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            specialty: d.specialty || d.role || "Medical Specialist",
            hospital: d.hospital || "Partner Hospital",
            experience: d.experience || (d.experienceYears ? `${d.experienceYears}+ Years` : "15+ Years"),
            rating: Number(d.rating) || 4.9,
            image: d.image || "/uploads/doctors/doctor-default.jpg",
        }));
        if (matched.length > 0) {
            doctors = matched;
        }
    }
    return {
        ...destination,
        hospitals,
        doctors,
    };
}
