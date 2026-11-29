import { z } from "zod";
export declare const CalculatorProcedureSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    category: z.ZodDefault<z.ZodString>;
    avgCostAbroad: z.ZodDefault<z.ZodString>;
    avgCostHome: z.ZodDefault<z.ZodString>;
    recoveryDays: z.ZodDefault<z.ZodString>;
    savingsPercentage: z.ZodDefault<z.ZodNumber>;
    popular: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    category: string;
    name: string;
    recoveryDays: string;
    savingsPercentage: number;
    active: boolean;
    avgCostAbroad: string;
    avgCostHome: string;
    popular: boolean;
}, {
    id: string;
    name: string;
    category?: string | undefined;
    recoveryDays?: string | undefined;
    savingsPercentage?: number | undefined;
    active?: boolean | undefined;
    avgCostAbroad?: string | undefined;
    avgCostHome?: string | undefined;
    popular?: boolean | undefined;
}>;
export type CalculatorProcedure = z.infer<typeof CalculatorProcedureSchema>;
export declare const DestinationCostMultiplierSchema: z.ZodObject<{
    country: z.ZodString;
    multiplier: z.ZodDefault<z.ZodNumber>;
    hotelPerNightUsd: z.ZodDefault<z.ZodNumber>;
    visaFeeUsd: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    country: string;
    multiplier: number;
    hotelPerNightUsd: number;
    visaFeeUsd: number;
}, {
    country: string;
    multiplier?: number | undefined;
    hotelPerNightUsd?: number | undefined;
    visaFeeUsd?: number | undefined;
}>;
export type DestinationCostMultiplier = z.infer<typeof DestinationCostMultiplierSchema>;
export declare const CalculatorPagePayloadSchema: z.ZodObject<{
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    badgeText: z.ZodDefault<z.ZodString>;
    disclaimerText: z.ZodDefault<z.ZodString>;
    procedures: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        category: z.ZodDefault<z.ZodString>;
        avgCostAbroad: z.ZodDefault<z.ZodString>;
        avgCostHome: z.ZodDefault<z.ZodString>;
        recoveryDays: z.ZodDefault<z.ZodString>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        popular: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        category: string;
        name: string;
        recoveryDays: string;
        savingsPercentage: number;
        active: boolean;
        avgCostAbroad: string;
        avgCostHome: string;
        popular: boolean;
    }, {
        id: string;
        name: string;
        category?: string | undefined;
        recoveryDays?: string | undefined;
        savingsPercentage?: number | undefined;
        active?: boolean | undefined;
        avgCostAbroad?: string | undefined;
        avgCostHome?: string | undefined;
        popular?: boolean | undefined;
    }>, "many">>;
    destinations: z.ZodDefault<z.ZodArray<z.ZodObject<{
        country: z.ZodString;
        multiplier: z.ZodDefault<z.ZodNumber>;
        hotelPerNightUsd: z.ZodDefault<z.ZodNumber>;
        visaFeeUsd: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        country: string;
        multiplier: number;
        hotelPerNightUsd: number;
        visaFeeUsd: number;
    }, {
        country: string;
        multiplier?: number | undefined;
        hotelPerNightUsd?: number | undefined;
        visaFeeUsd?: number | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    headline: string;
    subheadline: string;
    destinations: {
        country: string;
        multiplier: number;
        hotelPerNightUsd: number;
        visaFeeUsd: number;
    }[];
    procedures: {
        id: string;
        category: string;
        name: string;
        recoveryDays: string;
        savingsPercentage: number;
        active: boolean;
        avgCostAbroad: string;
        avgCostHome: string;
        popular: boolean;
    }[];
    badgeText: string;
    disclaimerText: string;
}, {
    headline?: string | undefined;
    subheadline?: string | undefined;
    destinations?: {
        country: string;
        multiplier?: number | undefined;
        hotelPerNightUsd?: number | undefined;
        visaFeeUsd?: number | undefined;
    }[] | undefined;
    procedures?: {
        id: string;
        name: string;
        category?: string | undefined;
        recoveryDays?: string | undefined;
        savingsPercentage?: number | undefined;
        active?: boolean | undefined;
        avgCostAbroad?: string | undefined;
        avgCostHome?: string | undefined;
        popular?: boolean | undefined;
    }[] | undefined;
    badgeText?: string | undefined;
    disclaimerText?: string | undefined;
}>;
export type CalculatorPagePayload = z.infer<typeof CalculatorPagePayloadSchema>;
export declare const DoctorCatalogueItemSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    specialty: z.ZodString;
    role: z.ZodOptional<z.ZodString>;
    designation: z.ZodOptional<z.ZodString>;
    experience: z.ZodOptional<z.ZodString>;
    hospital: z.ZodString;
    city: z.ZodDefault<z.ZodString>;
    country: z.ZodDefault<z.ZodString>;
    experienceYears: z.ZodDefault<z.ZodNumber>;
    rating: z.ZodDefault<z.ZodNumber>;
    reviewCount: z.ZodDefault<z.ZodNumber>;
    consultationFeeUsd: z.ZodDefault<z.ZodString>;
    procedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    image: z.ZodDefault<z.ZodString>;
    verified: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    slug: string;
    name: string;
    specialty: string;
    country: string;
    rating: number;
    city: string;
    image: string;
    hospital: string;
    active: boolean;
    verified: boolean;
    experienceYears: number;
    reviewCount: number;
    procedures: string[];
    consultationFeeUsd: string;
    role?: string | undefined;
    experience?: string | undefined;
    designation?: string | undefined;
}, {
    id: string;
    slug: string;
    name: string;
    specialty: string;
    hospital: string;
    role?: string | undefined;
    country?: string | undefined;
    rating?: number | undefined;
    city?: string | undefined;
    image?: string | undefined;
    experience?: string | undefined;
    active?: boolean | undefined;
    verified?: boolean | undefined;
    designation?: string | undefined;
    experienceYears?: number | undefined;
    reviewCount?: number | undefined;
    procedures?: string[] | undefined;
    consultationFeeUsd?: string | undefined;
}>;
export type DoctorCatalogueItem = z.infer<typeof DoctorCatalogueItemSchema>;
export declare const DoctorsPagePayloadSchema: z.ZodObject<{
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    searchPlaceholder: z.ZodDefault<z.ZodString>;
    featuredSpecialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    doctors: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        specialty: z.ZodString;
        role: z.ZodOptional<z.ZodString>;
        designation: z.ZodOptional<z.ZodString>;
        experience: z.ZodOptional<z.ZodString>;
        hospital: z.ZodString;
        city: z.ZodDefault<z.ZodString>;
        country: z.ZodDefault<z.ZodString>;
        experienceYears: z.ZodDefault<z.ZodNumber>;
        rating: z.ZodDefault<z.ZodNumber>;
        reviewCount: z.ZodDefault<z.ZodNumber>;
        consultationFeeUsd: z.ZodDefault<z.ZodString>;
        procedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        image: z.ZodDefault<z.ZodString>;
        verified: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        country: string;
        rating: number;
        city: string;
        image: string;
        hospital: string;
        active: boolean;
        verified: boolean;
        experienceYears: number;
        reviewCount: number;
        procedures: string[];
        consultationFeeUsd: string;
        role?: string | undefined;
        experience?: string | undefined;
        designation?: string | undefined;
    }, {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        hospital: string;
        role?: string | undefined;
        country?: string | undefined;
        rating?: number | undefined;
        city?: string | undefined;
        image?: string | undefined;
        experience?: string | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
        designation?: string | undefined;
        experienceYears?: number | undefined;
        reviewCount?: number | undefined;
        procedures?: string[] | undefined;
        consultationFeeUsd?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    headline: string;
    subheadline: string;
    doctors: {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        country: string;
        rating: number;
        city: string;
        image: string;
        hospital: string;
        active: boolean;
        verified: boolean;
        experienceYears: number;
        reviewCount: number;
        procedures: string[];
        consultationFeeUsd: string;
        role?: string | undefined;
        experience?: string | undefined;
        designation?: string | undefined;
    }[];
    searchPlaceholder: string;
    featuredSpecialties: string[];
}, {
    headline?: string | undefined;
    subheadline?: string | undefined;
    doctors?: {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        hospital: string;
        role?: string | undefined;
        country?: string | undefined;
        rating?: number | undefined;
        city?: string | undefined;
        image?: string | undefined;
        experience?: string | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
        designation?: string | undefined;
        experienceYears?: number | undefined;
        reviewCount?: number | undefined;
        procedures?: string[] | undefined;
        consultationFeeUsd?: string | undefined;
    }[] | undefined;
    searchPlaceholder?: string | undefined;
    featuredSpecialties?: string[] | undefined;
}>;
export type DoctorsPagePayload = z.infer<typeof DoctorsPagePayloadSchema>;
export declare const HospitalCatalogueItemSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    city: z.ZodDefault<z.ZodString>;
    location: z.ZodOptional<z.ZodString>;
    country: z.ZodDefault<z.ZodString>;
    accreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    accreditationText: z.ZodOptional<z.ZodString>;
    bedsCount: z.ZodDefault<z.ZodNumber>;
    rating: z.ZodDefault<z.ZodNumber>;
    reviewCount: z.ZodDefault<z.ZodNumber>;
    specialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    image: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodString>;
    verified: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    slug: string;
    name: string;
    country: string;
    rating: number;
    description: string;
    city: string;
    image: string;
    accreditations: string[];
    specialties: string[];
    bedsCount: number;
    active: boolean;
    verified: boolean;
    reviewCount: number;
    location?: string | undefined;
    accreditationText?: string | undefined;
}, {
    id: string;
    slug: string;
    name: string;
    country?: string | undefined;
    rating?: number | undefined;
    description?: string | undefined;
    city?: string | undefined;
    image?: string | undefined;
    accreditations?: string[] | undefined;
    specialties?: string[] | undefined;
    bedsCount?: number | undefined;
    active?: boolean | undefined;
    verified?: boolean | undefined;
    reviewCount?: number | undefined;
    location?: string | undefined;
    accreditationText?: string | undefined;
}>;
export type HospitalCatalogueItem = z.infer<typeof HospitalCatalogueItemSchema>;
export declare const HospitalsPagePayloadSchema: z.ZodObject<{
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    searchPlaceholder: z.ZodDefault<z.ZodString>;
    filterAccreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    hospitals: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        city: z.ZodDefault<z.ZodString>;
        location: z.ZodOptional<z.ZodString>;
        country: z.ZodDefault<z.ZodString>;
        accreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        accreditationText: z.ZodOptional<z.ZodString>;
        bedsCount: z.ZodDefault<z.ZodNumber>;
        rating: z.ZodDefault<z.ZodNumber>;
        reviewCount: z.ZodDefault<z.ZodNumber>;
        specialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        image: z.ZodDefault<z.ZodString>;
        description: z.ZodDefault<z.ZodString>;
        verified: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slug: string;
        name: string;
        country: string;
        rating: number;
        description: string;
        city: string;
        image: string;
        accreditations: string[];
        specialties: string[];
        bedsCount: number;
        active: boolean;
        verified: boolean;
        reviewCount: number;
        location?: string | undefined;
        accreditationText?: string | undefined;
    }, {
        id: string;
        slug: string;
        name: string;
        country?: string | undefined;
        rating?: number | undefined;
        description?: string | undefined;
        city?: string | undefined;
        image?: string | undefined;
        accreditations?: string[] | undefined;
        specialties?: string[] | undefined;
        bedsCount?: number | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
        reviewCount?: number | undefined;
        location?: string | undefined;
        accreditationText?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    headline: string;
    subheadline: string;
    hospitals: {
        id: string;
        slug: string;
        name: string;
        country: string;
        rating: number;
        description: string;
        city: string;
        image: string;
        accreditations: string[];
        specialties: string[];
        bedsCount: number;
        active: boolean;
        verified: boolean;
        reviewCount: number;
        location?: string | undefined;
        accreditationText?: string | undefined;
    }[];
    searchPlaceholder: string;
    filterAccreditations: string[];
}, {
    headline?: string | undefined;
    subheadline?: string | undefined;
    hospitals?: {
        id: string;
        slug: string;
        name: string;
        country?: string | undefined;
        rating?: number | undefined;
        description?: string | undefined;
        city?: string | undefined;
        image?: string | undefined;
        accreditations?: string[] | undefined;
        specialties?: string[] | undefined;
        bedsCount?: number | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
        reviewCount?: number | undefined;
        location?: string | undefined;
        accreditationText?: string | undefined;
    }[] | undefined;
    searchPlaceholder?: string | undefined;
    filterAccreditations?: string[] | undefined;
}>;
export type HospitalsPagePayload = z.infer<typeof HospitalsPagePayloadSchema>;
export declare const TreatmentCatalogueItemSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    slug: z.ZodString;
    category: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodString>;
    href: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodString>;
    fallbackImage: z.ZodDefault<z.ZodString>;
    procedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    avgCostAbroad: z.ZodDefault<z.ZodString>;
    avgCostHome: z.ZodDefault<z.ZodString>;
    recoveryTime: z.ZodDefault<z.ZodString>;
    isTopTreatment: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    title: string;
    slug: string;
    category: string;
    description: string;
    image: string;
    active: boolean;
    href: string;
    procedures: string[];
    avgCostAbroad: string;
    avgCostHome: string;
    recoveryTime: string;
    isTopTreatment: boolean;
    fallbackImage: string;
}, {
    id: string;
    title: string;
    slug: string;
    category?: string | undefined;
    description?: string | undefined;
    image?: string | undefined;
    active?: boolean | undefined;
    href?: string | undefined;
    procedures?: string[] | undefined;
    avgCostAbroad?: string | undefined;
    avgCostHome?: string | undefined;
    recoveryTime?: string | undefined;
    isTopTreatment?: boolean | undefined;
    fallbackImage?: string | undefined;
}>;
export type TreatmentCatalogueItem = z.infer<typeof TreatmentCatalogueItemSchema>;
export declare const TreatmentsPagePayloadSchema: z.ZodObject<{
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    topTreatmentsTitle: z.ZodDefault<z.ZodString>;
    allTreatmentsTitle: z.ZodDefault<z.ZodString>;
    freeConsultationTitle: z.ZodDefault<z.ZodString>;
    freeConsultationSubtitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareTitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareSubtitle: z.ZodDefault<z.ZodString>;
    treatments: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        slug: z.ZodString;
        category: z.ZodDefault<z.ZodString>;
        description: z.ZodDefault<z.ZodString>;
        href: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        fallbackImage: z.ZodDefault<z.ZodString>;
        procedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        avgCostAbroad: z.ZodDefault<z.ZodString>;
        avgCostHome: z.ZodDefault<z.ZodString>;
        recoveryTime: z.ZodDefault<z.ZodString>;
        isTopTreatment: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        title: string;
        slug: string;
        category: string;
        description: string;
        image: string;
        active: boolean;
        href: string;
        procedures: string[];
        avgCostAbroad: string;
        avgCostHome: string;
        recoveryTime: string;
        isTopTreatment: boolean;
        fallbackImage: string;
    }, {
        id: string;
        title: string;
        slug: string;
        category?: string | undefined;
        description?: string | undefined;
        image?: string | undefined;
        active?: boolean | undefined;
        href?: string | undefined;
        procedures?: string[] | undefined;
        avgCostAbroad?: string | undefined;
        avgCostHome?: string | undefined;
        recoveryTime?: string | undefined;
        isTopTreatment?: boolean | undefined;
        fallbackImage?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    headline: string;
    subheadline: string;
    freeConsultationTitle: string;
    freeConsultationSubtitle: string;
    confidentHealthcareTitle: string;
    confidentHealthcareSubtitle: string;
    topTreatmentsTitle: string;
    allTreatmentsTitle: string;
    treatments: {
        id: string;
        title: string;
        slug: string;
        category: string;
        description: string;
        image: string;
        active: boolean;
        href: string;
        procedures: string[];
        avgCostAbroad: string;
        avgCostHome: string;
        recoveryTime: string;
        isTopTreatment: boolean;
        fallbackImage: string;
    }[];
}, {
    headline?: string | undefined;
    subheadline?: string | undefined;
    freeConsultationTitle?: string | undefined;
    freeConsultationSubtitle?: string | undefined;
    confidentHealthcareTitle?: string | undefined;
    confidentHealthcareSubtitle?: string | undefined;
    topTreatmentsTitle?: string | undefined;
    allTreatmentsTitle?: string | undefined;
    treatments?: {
        id: string;
        title: string;
        slug: string;
        category?: string | undefined;
        description?: string | undefined;
        image?: string | undefined;
        active?: boolean | undefined;
        href?: string | undefined;
        procedures?: string[] | undefined;
        avgCostAbroad?: string | undefined;
        avgCostHome?: string | undefined;
        recoveryTime?: string | undefined;
        isTopTreatment?: boolean | undefined;
        fallbackImage?: string | undefined;
    }[] | undefined;
}>;
export type TreatmentsPagePayload = z.infer<typeof TreatmentsPagePayloadSchema>;
export declare const DestinationCatalogueItemSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
    country: z.ZodString;
    slug: z.ZodString;
    region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    cityHighlights: z.ZodDefault<z.ZodString>;
    popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    savingsPercentage: z.ZodDefault<z.ZodNumber>;
    hospitalCount: z.ZodDefault<z.ZodNumber>;
    visaProcessingDays: z.ZodDefault<z.ZodString>;
    flightConnectivity: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodString>;
    tagline: z.ZodDefault<z.ZodString>;
    featured: z.ZodDefault<z.ZodBoolean>;
    type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
    active: z.ZodDefault<z.ZodBoolean>;
    verified: z.ZodOptional<z.ZodBoolean>;
    overviewMarkdown: z.ZodOptional<z.ZodString>;
    whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        icon: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        description: string;
        icon: string;
    }, {
        title: string;
        description: string;
        icon?: string | undefined;
    }>, "many">>;
    costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
    travelInfo: z.ZodOptional<z.ZodAny>;
    faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
        question: z.ZodString;
        answer: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        question: string;
        answer: string;
    }, {
        question: string;
        answer: string;
    }>, "many">>;
    galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    metrics: z.ZodOptional<z.ZodObject<{
        accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
        avgSavingsPercentage: z.ZodOptional<z.ZodString>;
        annualMedicalTourists: z.ZodOptional<z.ZodString>;
        visaProcessingTime: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }>>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    id: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
    country: z.ZodString;
    slug: z.ZodString;
    region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    cityHighlights: z.ZodDefault<z.ZodString>;
    popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    savingsPercentage: z.ZodDefault<z.ZodNumber>;
    hospitalCount: z.ZodDefault<z.ZodNumber>;
    visaProcessingDays: z.ZodDefault<z.ZodString>;
    flightConnectivity: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodString>;
    tagline: z.ZodDefault<z.ZodString>;
    featured: z.ZodDefault<z.ZodBoolean>;
    type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
    active: z.ZodDefault<z.ZodBoolean>;
    verified: z.ZodOptional<z.ZodBoolean>;
    overviewMarkdown: z.ZodOptional<z.ZodString>;
    whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        icon: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        description: string;
        icon: string;
    }, {
        title: string;
        description: string;
        icon?: string | undefined;
    }>, "many">>;
    costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
    travelInfo: z.ZodOptional<z.ZodAny>;
    faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
        question: z.ZodString;
        answer: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        question: string;
        answer: string;
    }, {
        question: string;
        answer: string;
    }>, "many">>;
    galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    metrics: z.ZodOptional<z.ZodObject<{
        accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
        avgSavingsPercentage: z.ZodOptional<z.ZodString>;
        annualMedicalTourists: z.ZodOptional<z.ZodString>;
        visaProcessingTime: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }>>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    id: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
    country: z.ZodString;
    slug: z.ZodString;
    region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    cityHighlights: z.ZodDefault<z.ZodString>;
    popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    savingsPercentage: z.ZodDefault<z.ZodNumber>;
    hospitalCount: z.ZodDefault<z.ZodNumber>;
    visaProcessingDays: z.ZodDefault<z.ZodString>;
    flightConnectivity: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodString>;
    tagline: z.ZodDefault<z.ZodString>;
    featured: z.ZodDefault<z.ZodBoolean>;
    type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
    active: z.ZodDefault<z.ZodBoolean>;
    verified: z.ZodOptional<z.ZodBoolean>;
    overviewMarkdown: z.ZodOptional<z.ZodString>;
    whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        icon: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        description: string;
        icon: string;
    }, {
        title: string;
        description: string;
        icon?: string | undefined;
    }>, "many">>;
    costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
    travelInfo: z.ZodOptional<z.ZodAny>;
    faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
        question: z.ZodString;
        answer: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        question: string;
        answer: string;
    }, {
        question: string;
        answer: string;
    }>, "many">>;
    galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    metrics: z.ZodOptional<z.ZodObject<{
        accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
        avgSavingsPercentage: z.ZodOptional<z.ZodString>;
        annualMedicalTourists: z.ZodOptional<z.ZodString>;
        visaProcessingTime: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }>>;
}, z.ZodTypeAny, "passthrough">>;
export type DestinationCatalogueItem = z.infer<typeof DestinationCatalogueItemSchema>;
export declare const DestinationsPagePayloadSchema: z.ZodObject<{
    sectionTitle: z.ZodDefault<z.ZodString>;
    sectionSubtitle: z.ZodDefault<z.ZodString>;
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    heroImage: z.ZodDefault<z.ZodString>;
    searchPlaceholder: z.ZodDefault<z.ZodString>;
    searchGuaranteeText: z.ZodDefault<z.ZodString>;
    topDestinationsTitle: z.ZodDefault<z.ZodString>;
    topDestinationsSubtitle: z.ZodDefault<z.ZodString>;
    allDestinationsTitle: z.ZodDefault<z.ZodString>;
    allDestinationsSubtitle: z.ZodDefault<z.ZodString>;
    freeConsultationTitle: z.ZodDefault<z.ZodString>;
    freeConsultationSubtitle: z.ZodDefault<z.ZodString>;
    freeConsultationBadge: z.ZodDefault<z.ZodString>;
    freeConsultationCtaText: z.ZodDefault<z.ZodString>;
    freeConsultationImage: z.ZodDefault<z.ZodString>;
    freeConsultationCaption: z.ZodDefault<z.ZodString>;
    confidentHealthcareTitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareSubtitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareCtaText: z.ZodDefault<z.ZodString>;
    confidentHealthcareImage: z.ZodDefault<z.ZodString>;
    planAbroadTitle: z.ZodDefault<z.ZodString>;
    planAbroadSubtitle: z.ZodDefault<z.ZodString>;
    planAbroadPrimaryCta: z.ZodDefault<z.ZodString>;
    planAbroadSecondaryCta: z.ZodDefault<z.ZodString>;
    planAbroadImage: z.ZodDefault<z.ZodString>;
    destinations: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, "passthrough", z.ZodTypeAny, z.objectOutputType<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, z.ZodTypeAny, "passthrough">, z.objectInputType<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, z.ZodTypeAny, "passthrough">>, "many">>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    sectionTitle: z.ZodDefault<z.ZodString>;
    sectionSubtitle: z.ZodDefault<z.ZodString>;
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    heroImage: z.ZodDefault<z.ZodString>;
    searchPlaceholder: z.ZodDefault<z.ZodString>;
    searchGuaranteeText: z.ZodDefault<z.ZodString>;
    topDestinationsTitle: z.ZodDefault<z.ZodString>;
    topDestinationsSubtitle: z.ZodDefault<z.ZodString>;
    allDestinationsTitle: z.ZodDefault<z.ZodString>;
    allDestinationsSubtitle: z.ZodDefault<z.ZodString>;
    freeConsultationTitle: z.ZodDefault<z.ZodString>;
    freeConsultationSubtitle: z.ZodDefault<z.ZodString>;
    freeConsultationBadge: z.ZodDefault<z.ZodString>;
    freeConsultationCtaText: z.ZodDefault<z.ZodString>;
    freeConsultationImage: z.ZodDefault<z.ZodString>;
    freeConsultationCaption: z.ZodDefault<z.ZodString>;
    confidentHealthcareTitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareSubtitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareCtaText: z.ZodDefault<z.ZodString>;
    confidentHealthcareImage: z.ZodDefault<z.ZodString>;
    planAbroadTitle: z.ZodDefault<z.ZodString>;
    planAbroadSubtitle: z.ZodDefault<z.ZodString>;
    planAbroadPrimaryCta: z.ZodDefault<z.ZodString>;
    planAbroadSecondaryCta: z.ZodDefault<z.ZodString>;
    planAbroadImage: z.ZodDefault<z.ZodString>;
    destinations: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, "passthrough", z.ZodTypeAny, z.objectOutputType<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, z.ZodTypeAny, "passthrough">, z.objectInputType<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, z.ZodTypeAny, "passthrough">>, "many">>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    sectionTitle: z.ZodDefault<z.ZodString>;
    sectionSubtitle: z.ZodDefault<z.ZodString>;
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    heroImage: z.ZodDefault<z.ZodString>;
    searchPlaceholder: z.ZodDefault<z.ZodString>;
    searchGuaranteeText: z.ZodDefault<z.ZodString>;
    topDestinationsTitle: z.ZodDefault<z.ZodString>;
    topDestinationsSubtitle: z.ZodDefault<z.ZodString>;
    allDestinationsTitle: z.ZodDefault<z.ZodString>;
    allDestinationsSubtitle: z.ZodDefault<z.ZodString>;
    freeConsultationTitle: z.ZodDefault<z.ZodString>;
    freeConsultationSubtitle: z.ZodDefault<z.ZodString>;
    freeConsultationBadge: z.ZodDefault<z.ZodString>;
    freeConsultationCtaText: z.ZodDefault<z.ZodString>;
    freeConsultationImage: z.ZodDefault<z.ZodString>;
    freeConsultationCaption: z.ZodDefault<z.ZodString>;
    confidentHealthcareTitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareSubtitle: z.ZodDefault<z.ZodString>;
    confidentHealthcareCtaText: z.ZodDefault<z.ZodString>;
    confidentHealthcareImage: z.ZodDefault<z.ZodString>;
    planAbroadTitle: z.ZodDefault<z.ZodString>;
    planAbroadSubtitle: z.ZodDefault<z.ZodString>;
    planAbroadPrimaryCta: z.ZodDefault<z.ZodString>;
    planAbroadSecondaryCta: z.ZodDefault<z.ZodString>;
    planAbroadImage: z.ZodDefault<z.ZodString>;
    destinations: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, "passthrough", z.ZodTypeAny, z.objectOutputType<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, z.ZodTypeAny, "passthrough">, z.objectInputType<{
        id: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        country: z.ZodString;
        slug: z.ZodString;
        region: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        flag: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        cityHighlights: z.ZodDefault<z.ZodString>;
        popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalCount: z.ZodDefault<z.ZodNumber>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        flightConnectivity: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        tagline: z.ZodDefault<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["country", "city"]>>>;
        active: z.ZodDefault<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon: string;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodAny, "many">>;
        travelInfo: z.ZodOptional<z.ZodAny>;
        faqs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            question: z.ZodString;
            answer: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            question: string;
            answer: string;
        }, {
            question: string;
            answer: string;
        }>, "many">>;
        galleryImages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        metrics: z.ZodOptional<z.ZodObject<{
            accreditedHospitalsCount: z.ZodOptional<z.ZodString>;
            avgSavingsPercentage: z.ZodOptional<z.ZodString>;
            annualMedicalTourists: z.ZodOptional<z.ZodString>;
            visaProcessingTime: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }, {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        }>>;
    }, z.ZodTypeAny, "passthrough">>, "many">>;
}, z.ZodTypeAny, "passthrough">>;
export type DestinationsPagePayload = z.infer<typeof DestinationsPagePayloadSchema>;
export declare const CommunityStoryItemSchema: z.ZodObject<{
    id: z.ZodString;
    patientName: z.ZodString;
    originCountry: z.ZodDefault<z.ZodString>;
    destinationCountry: z.ZodDefault<z.ZodString>;
    hospitalName: z.ZodDefault<z.ZodString>;
    procedureName: z.ZodDefault<z.ZodString>;
    rating: z.ZodDefault<z.ZodNumber>;
    reviewText: z.ZodString;
    avatarUrl: z.ZodDefault<z.ZodString>;
    verifiedPatient: z.ZodDefault<z.ZodBoolean>;
    reviewDate: z.ZodDefault<z.ZodString>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    avatarUrl: string;
    hospitalName: string;
    rating: number;
    procedureName: string;
    active: boolean;
    patientName: string;
    originCountry: string;
    destinationCountry: string;
    reviewText: string;
    verifiedPatient: boolean;
    reviewDate: string;
}, {
    id: string;
    patientName: string;
    reviewText: string;
    avatarUrl?: string | undefined;
    hospitalName?: string | undefined;
    rating?: number | undefined;
    procedureName?: string | undefined;
    active?: boolean | undefined;
    originCountry?: string | undefined;
    destinationCountry?: string | undefined;
    verifiedPatient?: boolean | undefined;
    reviewDate?: string | undefined;
}>;
export type CommunityStoryItem = z.infer<typeof CommunityStoryItemSchema>;
export declare const CommunityPagePayloadSchema: z.ZodObject<{
    sectionTitle: z.ZodDefault<z.ZodString>;
    sectionSubtitle: z.ZodDefault<z.ZodString>;
    testimonials: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        patientName: z.ZodString;
        originCountry: z.ZodDefault<z.ZodString>;
        destinationCountry: z.ZodDefault<z.ZodString>;
        hospitalName: z.ZodDefault<z.ZodString>;
        procedureName: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        reviewText: z.ZodString;
        avatarUrl: z.ZodDefault<z.ZodString>;
        verifiedPatient: z.ZodDefault<z.ZodBoolean>;
        reviewDate: z.ZodDefault<z.ZodString>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        avatarUrl: string;
        hospitalName: string;
        rating: number;
        procedureName: string;
        active: boolean;
        patientName: string;
        originCountry: string;
        destinationCountry: string;
        reviewText: string;
        verifiedPatient: boolean;
        reviewDate: string;
    }, {
        id: string;
        patientName: string;
        reviewText: string;
        avatarUrl?: string | undefined;
        hospitalName?: string | undefined;
        rating?: number | undefined;
        procedureName?: string | undefined;
        active?: boolean | undefined;
        originCountry?: string | undefined;
        destinationCountry?: string | undefined;
        verifiedPatient?: boolean | undefined;
        reviewDate?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    sectionTitle: string;
    sectionSubtitle: string;
    testimonials: {
        id: string;
        avatarUrl: string;
        hospitalName: string;
        rating: number;
        procedureName: string;
        active: boolean;
        patientName: string;
        originCountry: string;
        destinationCountry: string;
        reviewText: string;
        verifiedPatient: boolean;
        reviewDate: string;
    }[];
}, {
    sectionTitle?: string | undefined;
    sectionSubtitle?: string | undefined;
    testimonials?: {
        id: string;
        patientName: string;
        reviewText: string;
        avatarUrl?: string | undefined;
        hospitalName?: string | undefined;
        rating?: number | undefined;
        procedureName?: string | undefined;
        active?: boolean | undefined;
        originCountry?: string | undefined;
        destinationCountry?: string | undefined;
        verifiedPatient?: boolean | undefined;
        reviewDate?: string | undefined;
    }[] | undefined;
}>;
export type CommunityPagePayload = z.infer<typeof CommunityPagePayloadSchema>;
export declare const AboutTeamMemberSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    role: z.ZodString;
    credentials: z.ZodDefault<z.ZodString>;
    bio: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodString>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    role: string;
    image: string;
    active: boolean;
    bio: string;
    credentials: string;
}, {
    id: string;
    name: string;
    role: string;
    image?: string | undefined;
    active?: boolean | undefined;
    bio?: string | undefined;
    credentials?: string | undefined;
}>;
export type AboutTeamMember = z.infer<typeof AboutTeamMemberSchema>;
export declare const AboutStatsSchema: z.ZodObject<{
    syncWithRealData: z.ZodDefault<z.ZodBoolean>;
    hospitals: z.ZodDefault<z.ZodString>;
    doctors: z.ZodDefault<z.ZodString>;
    countries: z.ZodDefault<z.ZodString>;
    googleRating: z.ZodDefault<z.ZodString>;
    googleReviewUrl: z.ZodDefault<z.ZodString>;
    trustScore: z.ZodDefault<z.ZodString>;
    trustpilotUrl: z.ZodDefault<z.ZodString>;
    patientsCoordinated: z.ZodDefault<z.ZodString>;
    partnerHospitals: z.ZodDefault<z.ZodString>;
    satisfactionRate: z.ZodDefault<z.ZodString>;
    countriesServed: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    hospitals: string;
    doctors: string;
    syncWithRealData: boolean;
    countries: string;
    googleRating: string;
    googleReviewUrl: string;
    trustScore: string;
    trustpilotUrl: string;
    patientsCoordinated: string;
    partnerHospitals: string;
    satisfactionRate: string;
    countriesServed: string;
}, {
    hospitals?: string | undefined;
    doctors?: string | undefined;
    syncWithRealData?: boolean | undefined;
    countries?: string | undefined;
    googleRating?: string | undefined;
    googleReviewUrl?: string | undefined;
    trustScore?: string | undefined;
    trustpilotUrl?: string | undefined;
    patientsCoordinated?: string | undefined;
    partnerHospitals?: string | undefined;
    satisfactionRate?: string | undefined;
    countriesServed?: string | undefined;
}>;
export type AboutStats = z.infer<typeof AboutStatsSchema>;
export declare const AboutTestimonialItemSchema: z.ZodObject<{
    id: z.ZodString;
    authorName: z.ZodString;
    authorRoleOrLocation: z.ZodDefault<z.ZodString>;
    avatarUrl: z.ZodDefault<z.ZodString>;
    rating: z.ZodDefault<z.ZodNumber>;
    quote: z.ZodString;
    source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
    sourceLabel: z.ZodDefault<z.ZodString>;
    dateLabel: z.ZodOptional<z.ZodString>;
    featured: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
    order: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    avatarUrl: string;
    quote: string;
    source: "manual" | "google" | "trustpilot";
    authorName: string;
    rating: number;
    order: number;
    active: boolean;
    featured: boolean;
    authorRoleOrLocation: string;
    sourceLabel: string;
    dateLabel?: string | undefined;
}, {
    id: string;
    quote: string;
    authorName: string;
    avatarUrl?: string | undefined;
    source?: "manual" | "google" | "trustpilot" | undefined;
    rating?: number | undefined;
    order?: number | undefined;
    active?: boolean | undefined;
    featured?: boolean | undefined;
    authorRoleOrLocation?: string | undefined;
    sourceLabel?: string | undefined;
    dateLabel?: string | undefined;
}>;
export type AboutTestimonialItem = z.infer<typeof AboutTestimonialItemSchema>;
export declare const ReviewBreakdownBarSchema: z.ZodObject<{
    stars: z.ZodNumber;
    count: z.ZodDefault<z.ZodNumber>;
    percentage: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    stars: number;
    count: number;
    percentage: number;
}, {
    stars: number;
    count?: number | undefined;
    percentage?: number | undefined;
}>;
export type ReviewBreakdownBar = z.infer<typeof ReviewBreakdownBarSchema>;
export declare const ReviewsSummaryMetricsSchema: z.ZodObject<{
    googleRating: z.ZodDefault<z.ZodString>;
    googleReviewCount: z.ZodDefault<z.ZodNumber>;
    googleProfileUrl: z.ZodDefault<z.ZodString>;
    googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
        stars: z.ZodNumber;
        count: z.ZodDefault<z.ZodNumber>;
        percentage: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        stars: number;
        count: number;
        percentage: number;
    }, {
        stars: number;
        count?: number | undefined;
        percentage?: number | undefined;
    }>, "many">>;
    trustpilotRating: z.ZodDefault<z.ZodString>;
    trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
    trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
    patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
    patientsCountriesLabel: z.ZodDefault<z.ZodString>;
    patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    googleRating: string;
    googleReviewCount: number;
    googleProfileUrl: string;
    googleBreakdown: {
        stars: number;
        count: number;
        percentage: number;
    }[];
    trustpilotRating: string;
    trustpilotReviewCount: number;
    trustpilotProfileUrl: string;
    patientsWorldwideLabel: string;
    patientsCountriesLabel: string;
    patientsWorldwideQuote: string;
}, {
    googleRating?: string | undefined;
    googleReviewCount?: number | undefined;
    googleProfileUrl?: string | undefined;
    googleBreakdown?: {
        stars: number;
        count?: number | undefined;
        percentage?: number | undefined;
    }[] | undefined;
    trustpilotRating?: string | undefined;
    trustpilotReviewCount?: number | undefined;
    trustpilotProfileUrl?: string | undefined;
    patientsWorldwideLabel?: string | undefined;
    patientsCountriesLabel?: string | undefined;
    patientsWorldwideQuote?: string | undefined;
}>;
export type ReviewsSummaryMetrics = z.infer<typeof ReviewsSummaryMetricsSchema>;
export declare const AboutReviewsIntegrationStatusSchema: z.ZodObject<{
    googleStatus: z.ZodDefault<z.ZodEnum<["connected", "unconfigured", "error", "manual"]>>;
    googleLastSyncedAt: z.ZodOptional<z.ZodString>;
    googleLastError: z.ZodOptional<z.ZodString>;
    trustpilotStatus: z.ZodDefault<z.ZodEnum<["connected", "unconfigured", "error", "manual"]>>;
    trustpilotLastSyncedAt: z.ZodOptional<z.ZodString>;
    trustpilotLastError: z.ZodOptional<z.ZodString>;
    usingFallback: z.ZodDefault<z.ZodBoolean>;
    resolvedFrom: z.ZodDefault<z.ZodEnum<["live", "manual", "hybrid"]>>;
}, "strip", z.ZodTypeAny, {
    googleStatus: "error" | "manual" | "connected" | "unconfigured";
    trustpilotStatus: "error" | "manual" | "connected" | "unconfigured";
    usingFallback: boolean;
    resolvedFrom: "manual" | "live" | "hybrid";
    googleLastSyncedAt?: string | undefined;
    googleLastError?: string | undefined;
    trustpilotLastSyncedAt?: string | undefined;
    trustpilotLastError?: string | undefined;
}, {
    googleStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
    googleLastSyncedAt?: string | undefined;
    googleLastError?: string | undefined;
    trustpilotStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
    trustpilotLastSyncedAt?: string | undefined;
    trustpilotLastError?: string | undefined;
    usingFallback?: boolean | undefined;
    resolvedFrom?: "manual" | "live" | "hybrid" | undefined;
}>;
export type AboutReviewsIntegrationStatus = z.infer<typeof AboutReviewsIntegrationStatusSchema>;
export declare const AboutReviewsSectionSchema: z.ZodObject<{
    sectionHeading: z.ZodDefault<z.ZodString>;
    sectionSubheading: z.ZodDefault<z.ZodString>;
    activeSourceMode: z.ZodDefault<z.ZodEnum<["auto", "manual"]>>;
    fallbackWhenBroken: z.ZodDefault<z.ZodBoolean>;
    manualSummary: z.ZodDefault<z.ZodObject<{
        googleRating: z.ZodDefault<z.ZodString>;
        googleReviewCount: z.ZodDefault<z.ZodNumber>;
        googleProfileUrl: z.ZodDefault<z.ZodString>;
        googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
            stars: z.ZodNumber;
            count: z.ZodDefault<z.ZodNumber>;
            percentage: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            stars: number;
            count: number;
            percentage: number;
        }, {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }>, "many">>;
        trustpilotRating: z.ZodDefault<z.ZodString>;
        trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
        trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
        patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
        patientsCountriesLabel: z.ZodDefault<z.ZodString>;
        patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        googleRating: string;
        googleReviewCount: number;
        googleProfileUrl: string;
        googleBreakdown: {
            stars: number;
            count: number;
            percentage: number;
        }[];
        trustpilotRating: string;
        trustpilotReviewCount: number;
        trustpilotProfileUrl: string;
        patientsWorldwideLabel: string;
        patientsCountriesLabel: string;
        patientsWorldwideQuote: string;
    }, {
        googleRating?: string | undefined;
        googleReviewCount?: number | undefined;
        googleProfileUrl?: string | undefined;
        googleBreakdown?: {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }[] | undefined;
        trustpilotRating?: string | undefined;
        trustpilotReviewCount?: number | undefined;
        trustpilotProfileUrl?: string | undefined;
        patientsWorldwideLabel?: string | undefined;
        patientsCountriesLabel?: string | undefined;
        patientsWorldwideQuote?: string | undefined;
    }>>;
    manualTestimonials: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        authorName: z.ZodString;
        authorRoleOrLocation: z.ZodDefault<z.ZodString>;
        avatarUrl: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        quote: z.ZodString;
        source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
        sourceLabel: z.ZodDefault<z.ZodString>;
        dateLabel: z.ZodOptional<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        avatarUrl: string;
        quote: string;
        source: "manual" | "google" | "trustpilot";
        authorName: string;
        rating: number;
        order: number;
        active: boolean;
        featured: boolean;
        authorRoleOrLocation: string;
        sourceLabel: string;
        dateLabel?: string | undefined;
    }, {
        id: string;
        quote: string;
        authorName: string;
        avatarUrl?: string | undefined;
        source?: "manual" | "google" | "trustpilot" | undefined;
        rating?: number | undefined;
        order?: number | undefined;
        active?: boolean | undefined;
        featured?: boolean | undefined;
        authorRoleOrLocation?: string | undefined;
        sourceLabel?: string | undefined;
        dateLabel?: string | undefined;
    }>, "many">>;
    syncedSummary: z.ZodOptional<z.ZodObject<{
        googleRating: z.ZodDefault<z.ZodString>;
        googleReviewCount: z.ZodDefault<z.ZodNumber>;
        googleProfileUrl: z.ZodDefault<z.ZodString>;
        googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
            stars: z.ZodNumber;
            count: z.ZodDefault<z.ZodNumber>;
            percentage: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            stars: number;
            count: number;
            percentage: number;
        }, {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }>, "many">>;
        trustpilotRating: z.ZodDefault<z.ZodString>;
        trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
        trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
        patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
        patientsCountriesLabel: z.ZodDefault<z.ZodString>;
        patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        googleRating: string;
        googleReviewCount: number;
        googleProfileUrl: string;
        googleBreakdown: {
            stars: number;
            count: number;
            percentage: number;
        }[];
        trustpilotRating: string;
        trustpilotReviewCount: number;
        trustpilotProfileUrl: string;
        patientsWorldwideLabel: string;
        patientsCountriesLabel: string;
        patientsWorldwideQuote: string;
    }, {
        googleRating?: string | undefined;
        googleReviewCount?: number | undefined;
        googleProfileUrl?: string | undefined;
        googleBreakdown?: {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }[] | undefined;
        trustpilotRating?: string | undefined;
        trustpilotReviewCount?: number | undefined;
        trustpilotProfileUrl?: string | undefined;
        patientsWorldwideLabel?: string | undefined;
        patientsCountriesLabel?: string | undefined;
        patientsWorldwideQuote?: string | undefined;
    }>>;
    syncedTestimonials: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        authorName: z.ZodString;
        authorRoleOrLocation: z.ZodDefault<z.ZodString>;
        avatarUrl: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        quote: z.ZodString;
        source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
        sourceLabel: z.ZodDefault<z.ZodString>;
        dateLabel: z.ZodOptional<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        avatarUrl: string;
        quote: string;
        source: "manual" | "google" | "trustpilot";
        authorName: string;
        rating: number;
        order: number;
        active: boolean;
        featured: boolean;
        authorRoleOrLocation: string;
        sourceLabel: string;
        dateLabel?: string | undefined;
    }, {
        id: string;
        quote: string;
        authorName: string;
        avatarUrl?: string | undefined;
        source?: "manual" | "google" | "trustpilot" | undefined;
        rating?: number | undefined;
        order?: number | undefined;
        active?: boolean | undefined;
        featured?: boolean | undefined;
        authorRoleOrLocation?: string | undefined;
        sourceLabel?: string | undefined;
        dateLabel?: string | undefined;
    }>, "many">>;
    integrationStatus: z.ZodOptional<z.ZodObject<{
        googleStatus: z.ZodDefault<z.ZodEnum<["connected", "unconfigured", "error", "manual"]>>;
        googleLastSyncedAt: z.ZodOptional<z.ZodString>;
        googleLastError: z.ZodOptional<z.ZodString>;
        trustpilotStatus: z.ZodDefault<z.ZodEnum<["connected", "unconfigured", "error", "manual"]>>;
        trustpilotLastSyncedAt: z.ZodOptional<z.ZodString>;
        trustpilotLastError: z.ZodOptional<z.ZodString>;
        usingFallback: z.ZodDefault<z.ZodBoolean>;
        resolvedFrom: z.ZodDefault<z.ZodEnum<["live", "manual", "hybrid"]>>;
    }, "strip", z.ZodTypeAny, {
        googleStatus: "error" | "manual" | "connected" | "unconfigured";
        trustpilotStatus: "error" | "manual" | "connected" | "unconfigured";
        usingFallback: boolean;
        resolvedFrom: "manual" | "live" | "hybrid";
        googleLastSyncedAt?: string | undefined;
        googleLastError?: string | undefined;
        trustpilotLastSyncedAt?: string | undefined;
        trustpilotLastError?: string | undefined;
    }, {
        googleStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
        googleLastSyncedAt?: string | undefined;
        googleLastError?: string | undefined;
        trustpilotStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
        trustpilotLastSyncedAt?: string | undefined;
        trustpilotLastError?: string | undefined;
        usingFallback?: boolean | undefined;
        resolvedFrom?: "manual" | "live" | "hybrid" | undefined;
    }>>;
    resolvedSummary: z.ZodOptional<z.ZodObject<{
        googleRating: z.ZodDefault<z.ZodString>;
        googleReviewCount: z.ZodDefault<z.ZodNumber>;
        googleProfileUrl: z.ZodDefault<z.ZodString>;
        googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
            stars: z.ZodNumber;
            count: z.ZodDefault<z.ZodNumber>;
            percentage: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            stars: number;
            count: number;
            percentage: number;
        }, {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }>, "many">>;
        trustpilotRating: z.ZodDefault<z.ZodString>;
        trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
        trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
        patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
        patientsCountriesLabel: z.ZodDefault<z.ZodString>;
        patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        googleRating: string;
        googleReviewCount: number;
        googleProfileUrl: string;
        googleBreakdown: {
            stars: number;
            count: number;
            percentage: number;
        }[];
        trustpilotRating: string;
        trustpilotReviewCount: number;
        trustpilotProfileUrl: string;
        patientsWorldwideLabel: string;
        patientsCountriesLabel: string;
        patientsWorldwideQuote: string;
    }, {
        googleRating?: string | undefined;
        googleReviewCount?: number | undefined;
        googleProfileUrl?: string | undefined;
        googleBreakdown?: {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }[] | undefined;
        trustpilotRating?: string | undefined;
        trustpilotReviewCount?: number | undefined;
        trustpilotProfileUrl?: string | undefined;
        patientsWorldwideLabel?: string | undefined;
        patientsCountriesLabel?: string | undefined;
        patientsWorldwideQuote?: string | undefined;
    }>>;
    resolvedTestimonials: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        authorName: z.ZodString;
        authorRoleOrLocation: z.ZodDefault<z.ZodString>;
        avatarUrl: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        quote: z.ZodString;
        source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
        sourceLabel: z.ZodDefault<z.ZodString>;
        dateLabel: z.ZodOptional<z.ZodString>;
        featured: z.ZodDefault<z.ZodBoolean>;
        active: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        avatarUrl: string;
        quote: string;
        source: "manual" | "google" | "trustpilot";
        authorName: string;
        rating: number;
        order: number;
        active: boolean;
        featured: boolean;
        authorRoleOrLocation: string;
        sourceLabel: string;
        dateLabel?: string | undefined;
    }, {
        id: string;
        quote: string;
        authorName: string;
        avatarUrl?: string | undefined;
        source?: "manual" | "google" | "trustpilot" | undefined;
        rating?: number | undefined;
        order?: number | undefined;
        active?: boolean | undefined;
        featured?: boolean | undefined;
        authorRoleOrLocation?: string | undefined;
        sourceLabel?: string | undefined;
        dateLabel?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    sectionHeading: string;
    sectionSubheading: string;
    activeSourceMode: "auto" | "manual";
    fallbackWhenBroken: boolean;
    manualSummary: {
        googleRating: string;
        googleReviewCount: number;
        googleProfileUrl: string;
        googleBreakdown: {
            stars: number;
            count: number;
            percentage: number;
        }[];
        trustpilotRating: string;
        trustpilotReviewCount: number;
        trustpilotProfileUrl: string;
        patientsWorldwideLabel: string;
        patientsCountriesLabel: string;
        patientsWorldwideQuote: string;
    };
    manualTestimonials: {
        id: string;
        avatarUrl: string;
        quote: string;
        source: "manual" | "google" | "trustpilot";
        authorName: string;
        rating: number;
        order: number;
        active: boolean;
        featured: boolean;
        authorRoleOrLocation: string;
        sourceLabel: string;
        dateLabel?: string | undefined;
    }[];
    syncedTestimonials: {
        id: string;
        avatarUrl: string;
        quote: string;
        source: "manual" | "google" | "trustpilot";
        authorName: string;
        rating: number;
        order: number;
        active: boolean;
        featured: boolean;
        authorRoleOrLocation: string;
        sourceLabel: string;
        dateLabel?: string | undefined;
    }[];
    syncedSummary?: {
        googleRating: string;
        googleReviewCount: number;
        googleProfileUrl: string;
        googleBreakdown: {
            stars: number;
            count: number;
            percentage: number;
        }[];
        trustpilotRating: string;
        trustpilotReviewCount: number;
        trustpilotProfileUrl: string;
        patientsWorldwideLabel: string;
        patientsCountriesLabel: string;
        patientsWorldwideQuote: string;
    } | undefined;
    integrationStatus?: {
        googleStatus: "error" | "manual" | "connected" | "unconfigured";
        trustpilotStatus: "error" | "manual" | "connected" | "unconfigured";
        usingFallback: boolean;
        resolvedFrom: "manual" | "live" | "hybrid";
        googleLastSyncedAt?: string | undefined;
        googleLastError?: string | undefined;
        trustpilotLastSyncedAt?: string | undefined;
        trustpilotLastError?: string | undefined;
    } | undefined;
    resolvedSummary?: {
        googleRating: string;
        googleReviewCount: number;
        googleProfileUrl: string;
        googleBreakdown: {
            stars: number;
            count: number;
            percentage: number;
        }[];
        trustpilotRating: string;
        trustpilotReviewCount: number;
        trustpilotProfileUrl: string;
        patientsWorldwideLabel: string;
        patientsCountriesLabel: string;
        patientsWorldwideQuote: string;
    } | undefined;
    resolvedTestimonials?: {
        id: string;
        avatarUrl: string;
        quote: string;
        source: "manual" | "google" | "trustpilot";
        authorName: string;
        rating: number;
        order: number;
        active: boolean;
        featured: boolean;
        authorRoleOrLocation: string;
        sourceLabel: string;
        dateLabel?: string | undefined;
    }[] | undefined;
}, {
    sectionHeading?: string | undefined;
    sectionSubheading?: string | undefined;
    activeSourceMode?: "auto" | "manual" | undefined;
    fallbackWhenBroken?: boolean | undefined;
    manualSummary?: {
        googleRating?: string | undefined;
        googleReviewCount?: number | undefined;
        googleProfileUrl?: string | undefined;
        googleBreakdown?: {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }[] | undefined;
        trustpilotRating?: string | undefined;
        trustpilotReviewCount?: number | undefined;
        trustpilotProfileUrl?: string | undefined;
        patientsWorldwideLabel?: string | undefined;
        patientsCountriesLabel?: string | undefined;
        patientsWorldwideQuote?: string | undefined;
    } | undefined;
    manualTestimonials?: {
        id: string;
        quote: string;
        authorName: string;
        avatarUrl?: string | undefined;
        source?: "manual" | "google" | "trustpilot" | undefined;
        rating?: number | undefined;
        order?: number | undefined;
        active?: boolean | undefined;
        featured?: boolean | undefined;
        authorRoleOrLocation?: string | undefined;
        sourceLabel?: string | undefined;
        dateLabel?: string | undefined;
    }[] | undefined;
    syncedSummary?: {
        googleRating?: string | undefined;
        googleReviewCount?: number | undefined;
        googleProfileUrl?: string | undefined;
        googleBreakdown?: {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }[] | undefined;
        trustpilotRating?: string | undefined;
        trustpilotReviewCount?: number | undefined;
        trustpilotProfileUrl?: string | undefined;
        patientsWorldwideLabel?: string | undefined;
        patientsCountriesLabel?: string | undefined;
        patientsWorldwideQuote?: string | undefined;
    } | undefined;
    syncedTestimonials?: {
        id: string;
        quote: string;
        authorName: string;
        avatarUrl?: string | undefined;
        source?: "manual" | "google" | "trustpilot" | undefined;
        rating?: number | undefined;
        order?: number | undefined;
        active?: boolean | undefined;
        featured?: boolean | undefined;
        authorRoleOrLocation?: string | undefined;
        sourceLabel?: string | undefined;
        dateLabel?: string | undefined;
    }[] | undefined;
    integrationStatus?: {
        googleStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
        googleLastSyncedAt?: string | undefined;
        googleLastError?: string | undefined;
        trustpilotStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
        trustpilotLastSyncedAt?: string | undefined;
        trustpilotLastError?: string | undefined;
        usingFallback?: boolean | undefined;
        resolvedFrom?: "manual" | "live" | "hybrid" | undefined;
    } | undefined;
    resolvedSummary?: {
        googleRating?: string | undefined;
        googleReviewCount?: number | undefined;
        googleProfileUrl?: string | undefined;
        googleBreakdown?: {
            stars: number;
            count?: number | undefined;
            percentage?: number | undefined;
        }[] | undefined;
        trustpilotRating?: string | undefined;
        trustpilotReviewCount?: number | undefined;
        trustpilotProfileUrl?: string | undefined;
        patientsWorldwideLabel?: string | undefined;
        patientsCountriesLabel?: string | undefined;
        patientsWorldwideQuote?: string | undefined;
    } | undefined;
    resolvedTestimonials?: {
        id: string;
        quote: string;
        authorName: string;
        avatarUrl?: string | undefined;
        source?: "manual" | "google" | "trustpilot" | undefined;
        rating?: number | undefined;
        order?: number | undefined;
        active?: boolean | undefined;
        featured?: boolean | undefined;
        authorRoleOrLocation?: string | undefined;
        sourceLabel?: string | undefined;
        dateLabel?: string | undefined;
    }[] | undefined;
}>;
export type AboutReviewsSection = z.infer<typeof AboutReviewsSectionSchema>;
export declare const AboutPagePayloadSchema: z.ZodObject<{
    headline: z.ZodDefault<z.ZodString>;
    subheadline: z.ZodDefault<z.ZodString>;
    mission: z.ZodDefault<z.ZodString>;
    vision: z.ZodDefault<z.ZodString>;
    stats: z.ZodDefault<z.ZodObject<{
        syncWithRealData: z.ZodDefault<z.ZodBoolean>;
        hospitals: z.ZodDefault<z.ZodString>;
        doctors: z.ZodDefault<z.ZodString>;
        countries: z.ZodDefault<z.ZodString>;
        googleRating: z.ZodDefault<z.ZodString>;
        googleReviewUrl: z.ZodDefault<z.ZodString>;
        trustScore: z.ZodDefault<z.ZodString>;
        trustpilotUrl: z.ZodDefault<z.ZodString>;
        patientsCoordinated: z.ZodDefault<z.ZodString>;
        partnerHospitals: z.ZodDefault<z.ZodString>;
        satisfactionRate: z.ZodDefault<z.ZodString>;
        countriesServed: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        hospitals: string;
        doctors: string;
        syncWithRealData: boolean;
        countries: string;
        googleRating: string;
        googleReviewUrl: string;
        trustScore: string;
        trustpilotUrl: string;
        patientsCoordinated: string;
        partnerHospitals: string;
        satisfactionRate: string;
        countriesServed: string;
    }, {
        hospitals?: string | undefined;
        doctors?: string | undefined;
        syncWithRealData?: boolean | undefined;
        countries?: string | undefined;
        googleRating?: string | undefined;
        googleReviewUrl?: string | undefined;
        trustScore?: string | undefined;
        trustpilotUrl?: string | undefined;
        patientsCoordinated?: string | undefined;
        partnerHospitals?: string | undefined;
        satisfactionRate?: string | undefined;
        countriesServed?: string | undefined;
    }>>;
    teamMembers: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        role: z.ZodString;
        credentials: z.ZodDefault<z.ZodString>;
        bio: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodString>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        name: string;
        role: string;
        image: string;
        active: boolean;
        bio: string;
        credentials: string;
    }, {
        id: string;
        name: string;
        role: string;
        image?: string | undefined;
        active?: boolean | undefined;
        bio?: string | undefined;
        credentials?: string | undefined;
    }>, "many">>;
    reviewsSection: z.ZodOptional<z.ZodObject<{
        sectionHeading: z.ZodDefault<z.ZodString>;
        sectionSubheading: z.ZodDefault<z.ZodString>;
        activeSourceMode: z.ZodDefault<z.ZodEnum<["auto", "manual"]>>;
        fallbackWhenBroken: z.ZodDefault<z.ZodBoolean>;
        manualSummary: z.ZodDefault<z.ZodObject<{
            googleRating: z.ZodDefault<z.ZodString>;
            googleReviewCount: z.ZodDefault<z.ZodNumber>;
            googleProfileUrl: z.ZodDefault<z.ZodString>;
            googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
                stars: z.ZodNumber;
                count: z.ZodDefault<z.ZodNumber>;
                percentage: z.ZodDefault<z.ZodNumber>;
            }, "strip", z.ZodTypeAny, {
                stars: number;
                count: number;
                percentage: number;
            }, {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }>, "many">>;
            trustpilotRating: z.ZodDefault<z.ZodString>;
            trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
            trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
            patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
            patientsCountriesLabel: z.ZodDefault<z.ZodString>;
            patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        }, {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        }>>;
        manualTestimonials: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            authorName: z.ZodString;
            authorRoleOrLocation: z.ZodDefault<z.ZodString>;
            avatarUrl: z.ZodDefault<z.ZodString>;
            rating: z.ZodDefault<z.ZodNumber>;
            quote: z.ZodString;
            source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
            sourceLabel: z.ZodDefault<z.ZodString>;
            dateLabel: z.ZodOptional<z.ZodString>;
            featured: z.ZodDefault<z.ZodBoolean>;
            active: z.ZodDefault<z.ZodBoolean>;
            order: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }, {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }>, "many">>;
        syncedSummary: z.ZodOptional<z.ZodObject<{
            googleRating: z.ZodDefault<z.ZodString>;
            googleReviewCount: z.ZodDefault<z.ZodNumber>;
            googleProfileUrl: z.ZodDefault<z.ZodString>;
            googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
                stars: z.ZodNumber;
                count: z.ZodDefault<z.ZodNumber>;
                percentage: z.ZodDefault<z.ZodNumber>;
            }, "strip", z.ZodTypeAny, {
                stars: number;
                count: number;
                percentage: number;
            }, {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }>, "many">>;
            trustpilotRating: z.ZodDefault<z.ZodString>;
            trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
            trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
            patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
            patientsCountriesLabel: z.ZodDefault<z.ZodString>;
            patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        }, {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        }>>;
        syncedTestimonials: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            authorName: z.ZodString;
            authorRoleOrLocation: z.ZodDefault<z.ZodString>;
            avatarUrl: z.ZodDefault<z.ZodString>;
            rating: z.ZodDefault<z.ZodNumber>;
            quote: z.ZodString;
            source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
            sourceLabel: z.ZodDefault<z.ZodString>;
            dateLabel: z.ZodOptional<z.ZodString>;
            featured: z.ZodDefault<z.ZodBoolean>;
            active: z.ZodDefault<z.ZodBoolean>;
            order: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }, {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }>, "many">>;
        integrationStatus: z.ZodOptional<z.ZodObject<{
            googleStatus: z.ZodDefault<z.ZodEnum<["connected", "unconfigured", "error", "manual"]>>;
            googleLastSyncedAt: z.ZodOptional<z.ZodString>;
            googleLastError: z.ZodOptional<z.ZodString>;
            trustpilotStatus: z.ZodDefault<z.ZodEnum<["connected", "unconfigured", "error", "manual"]>>;
            trustpilotLastSyncedAt: z.ZodOptional<z.ZodString>;
            trustpilotLastError: z.ZodOptional<z.ZodString>;
            usingFallback: z.ZodDefault<z.ZodBoolean>;
            resolvedFrom: z.ZodDefault<z.ZodEnum<["live", "manual", "hybrid"]>>;
        }, "strip", z.ZodTypeAny, {
            googleStatus: "error" | "manual" | "connected" | "unconfigured";
            trustpilotStatus: "error" | "manual" | "connected" | "unconfigured";
            usingFallback: boolean;
            resolvedFrom: "manual" | "live" | "hybrid";
            googleLastSyncedAt?: string | undefined;
            googleLastError?: string | undefined;
            trustpilotLastSyncedAt?: string | undefined;
            trustpilotLastError?: string | undefined;
        }, {
            googleStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
            googleLastSyncedAt?: string | undefined;
            googleLastError?: string | undefined;
            trustpilotStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
            trustpilotLastSyncedAt?: string | undefined;
            trustpilotLastError?: string | undefined;
            usingFallback?: boolean | undefined;
            resolvedFrom?: "manual" | "live" | "hybrid" | undefined;
        }>>;
        resolvedSummary: z.ZodOptional<z.ZodObject<{
            googleRating: z.ZodDefault<z.ZodString>;
            googleReviewCount: z.ZodDefault<z.ZodNumber>;
            googleProfileUrl: z.ZodDefault<z.ZodString>;
            googleBreakdown: z.ZodDefault<z.ZodArray<z.ZodObject<{
                stars: z.ZodNumber;
                count: z.ZodDefault<z.ZodNumber>;
                percentage: z.ZodDefault<z.ZodNumber>;
            }, "strip", z.ZodTypeAny, {
                stars: number;
                count: number;
                percentage: number;
            }, {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }>, "many">>;
            trustpilotRating: z.ZodDefault<z.ZodString>;
            trustpilotReviewCount: z.ZodDefault<z.ZodNumber>;
            trustpilotProfileUrl: z.ZodDefault<z.ZodString>;
            patientsWorldwideLabel: z.ZodDefault<z.ZodString>;
            patientsCountriesLabel: z.ZodDefault<z.ZodString>;
            patientsWorldwideQuote: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        }, {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        }>>;
        resolvedTestimonials: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            authorName: z.ZodString;
            authorRoleOrLocation: z.ZodDefault<z.ZodString>;
            avatarUrl: z.ZodDefault<z.ZodString>;
            rating: z.ZodDefault<z.ZodNumber>;
            quote: z.ZodString;
            source: z.ZodDefault<z.ZodEnum<["google", "trustpilot", "manual"]>>;
            sourceLabel: z.ZodDefault<z.ZodString>;
            dateLabel: z.ZodOptional<z.ZodString>;
            featured: z.ZodDefault<z.ZodBoolean>;
            active: z.ZodDefault<z.ZodBoolean>;
            order: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }, {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        sectionHeading: string;
        sectionSubheading: string;
        activeSourceMode: "auto" | "manual";
        fallbackWhenBroken: boolean;
        manualSummary: {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        };
        manualTestimonials: {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }[];
        syncedTestimonials: {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }[];
        syncedSummary?: {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        } | undefined;
        integrationStatus?: {
            googleStatus: "error" | "manual" | "connected" | "unconfigured";
            trustpilotStatus: "error" | "manual" | "connected" | "unconfigured";
            usingFallback: boolean;
            resolvedFrom: "manual" | "live" | "hybrid";
            googleLastSyncedAt?: string | undefined;
            googleLastError?: string | undefined;
            trustpilotLastSyncedAt?: string | undefined;
            trustpilotLastError?: string | undefined;
        } | undefined;
        resolvedSummary?: {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        } | undefined;
        resolvedTestimonials?: {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }[] | undefined;
    }, {
        sectionHeading?: string | undefined;
        sectionSubheading?: string | undefined;
        activeSourceMode?: "auto" | "manual" | undefined;
        fallbackWhenBroken?: boolean | undefined;
        manualSummary?: {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        } | undefined;
        manualTestimonials?: {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }[] | undefined;
        syncedSummary?: {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        } | undefined;
        syncedTestimonials?: {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }[] | undefined;
        integrationStatus?: {
            googleStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
            googleLastSyncedAt?: string | undefined;
            googleLastError?: string | undefined;
            trustpilotStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
            trustpilotLastSyncedAt?: string | undefined;
            trustpilotLastError?: string | undefined;
            usingFallback?: boolean | undefined;
            resolvedFrom?: "manual" | "live" | "hybrid" | undefined;
        } | undefined;
        resolvedSummary?: {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        } | undefined;
        resolvedTestimonials?: {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }[] | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    headline: string;
    subheadline: string;
    mission: string;
    vision: string;
    stats: {
        hospitals: string;
        doctors: string;
        syncWithRealData: boolean;
        countries: string;
        googleRating: string;
        googleReviewUrl: string;
        trustScore: string;
        trustpilotUrl: string;
        patientsCoordinated: string;
        partnerHospitals: string;
        satisfactionRate: string;
        countriesServed: string;
    };
    teamMembers: {
        id: string;
        name: string;
        role: string;
        image: string;
        active: boolean;
        bio: string;
        credentials: string;
    }[];
    reviewsSection?: {
        sectionHeading: string;
        sectionSubheading: string;
        activeSourceMode: "auto" | "manual";
        fallbackWhenBroken: boolean;
        manualSummary: {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        };
        manualTestimonials: {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }[];
        syncedTestimonials: {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }[];
        syncedSummary?: {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        } | undefined;
        integrationStatus?: {
            googleStatus: "error" | "manual" | "connected" | "unconfigured";
            trustpilotStatus: "error" | "manual" | "connected" | "unconfigured";
            usingFallback: boolean;
            resolvedFrom: "manual" | "live" | "hybrid";
            googleLastSyncedAt?: string | undefined;
            googleLastError?: string | undefined;
            trustpilotLastSyncedAt?: string | undefined;
            trustpilotLastError?: string | undefined;
        } | undefined;
        resolvedSummary?: {
            googleRating: string;
            googleReviewCount: number;
            googleProfileUrl: string;
            googleBreakdown: {
                stars: number;
                count: number;
                percentage: number;
            }[];
            trustpilotRating: string;
            trustpilotReviewCount: number;
            trustpilotProfileUrl: string;
            patientsWorldwideLabel: string;
            patientsCountriesLabel: string;
            patientsWorldwideQuote: string;
        } | undefined;
        resolvedTestimonials?: {
            id: string;
            avatarUrl: string;
            quote: string;
            source: "manual" | "google" | "trustpilot";
            authorName: string;
            rating: number;
            order: number;
            active: boolean;
            featured: boolean;
            authorRoleOrLocation: string;
            sourceLabel: string;
            dateLabel?: string | undefined;
        }[] | undefined;
    } | undefined;
}, {
    headline?: string | undefined;
    subheadline?: string | undefined;
    mission?: string | undefined;
    vision?: string | undefined;
    stats?: {
        hospitals?: string | undefined;
        doctors?: string | undefined;
        syncWithRealData?: boolean | undefined;
        countries?: string | undefined;
        googleRating?: string | undefined;
        googleReviewUrl?: string | undefined;
        trustScore?: string | undefined;
        trustpilotUrl?: string | undefined;
        patientsCoordinated?: string | undefined;
        partnerHospitals?: string | undefined;
        satisfactionRate?: string | undefined;
        countriesServed?: string | undefined;
    } | undefined;
    teamMembers?: {
        id: string;
        name: string;
        role: string;
        image?: string | undefined;
        active?: boolean | undefined;
        bio?: string | undefined;
        credentials?: string | undefined;
    }[] | undefined;
    reviewsSection?: {
        sectionHeading?: string | undefined;
        sectionSubheading?: string | undefined;
        activeSourceMode?: "auto" | "manual" | undefined;
        fallbackWhenBroken?: boolean | undefined;
        manualSummary?: {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        } | undefined;
        manualTestimonials?: {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }[] | undefined;
        syncedSummary?: {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        } | undefined;
        syncedTestimonials?: {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }[] | undefined;
        integrationStatus?: {
            googleStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
            googleLastSyncedAt?: string | undefined;
            googleLastError?: string | undefined;
            trustpilotStatus?: "error" | "manual" | "connected" | "unconfigured" | undefined;
            trustpilotLastSyncedAt?: string | undefined;
            trustpilotLastError?: string | undefined;
            usingFallback?: boolean | undefined;
            resolvedFrom?: "manual" | "live" | "hybrid" | undefined;
        } | undefined;
        resolvedSummary?: {
            googleRating?: string | undefined;
            googleReviewCount?: number | undefined;
            googleProfileUrl?: string | undefined;
            googleBreakdown?: {
                stars: number;
                count?: number | undefined;
                percentage?: number | undefined;
            }[] | undefined;
            trustpilotRating?: string | undefined;
            trustpilotReviewCount?: number | undefined;
            trustpilotProfileUrl?: string | undefined;
            patientsWorldwideLabel?: string | undefined;
            patientsCountriesLabel?: string | undefined;
            patientsWorldwideQuote?: string | undefined;
        } | undefined;
        resolvedTestimonials?: {
            id: string;
            quote: string;
            authorName: string;
            avatarUrl?: string | undefined;
            source?: "manual" | "google" | "trustpilot" | undefined;
            rating?: number | undefined;
            order?: number | undefined;
            active?: boolean | undefined;
            featured?: boolean | undefined;
            authorRoleOrLocation?: string | undefined;
            sourceLabel?: string | undefined;
            dateLabel?: string | undefined;
        }[] | undefined;
    } | undefined;
}>;
export type AboutPagePayload = z.infer<typeof AboutPagePayloadSchema>;
export declare const UpdatePagePayloadDTO: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    seo: z.ZodOptional<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        canonicalPath: z.ZodString;
        ogMediaId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        robots: z.ZodDefault<z.ZodString>;
        schemaKind: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        description: string;
        canonicalPath: string;
        robots: string;
        schemaKind: string;
        ogMediaId?: string | null | undefined;
    }, {
        title: string;
        description: string;
        canonicalPath: string;
        ogMediaId?: string | null | undefined;
        robots?: string | undefined;
        schemaKind?: string | undefined;
    }>>;
    publishImmediately: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    payload: Record<string, unknown>;
    publishImmediately: boolean;
    title?: string | undefined;
    seo?: {
        title: string;
        description: string;
        canonicalPath: string;
        robots: string;
        schemaKind: string;
        ogMediaId?: string | null | undefined;
    } | undefined;
}, {
    payload: Record<string, unknown>;
    title?: string | undefined;
    seo?: {
        title: string;
        description: string;
        canonicalPath: string;
        ogMediaId?: string | null | undefined;
        robots?: string | undefined;
        schemaKind?: string | undefined;
    } | undefined;
    publishImmediately?: boolean | undefined;
}>;
export type UpdatePagePayloadDTO = z.infer<typeof UpdatePagePayloadDTO>;
export declare const ManageItemActionDTO: z.ZodObject<{
    itemType: z.ZodEnum<["doctor", "hospital", "treatment", "destination", "community", "teamMember", "calculatorProcedure"]>;
    action: z.ZodEnum<["create", "update", "delete", "toggleActive"]>;
    item: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    itemId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    itemType: "treatment" | "doctor" | "hospital" | "community" | "destination" | "teamMember" | "calculatorProcedure";
    action: "create" | "update" | "delete" | "toggleActive";
    item: Record<string, unknown>;
    itemId?: string | undefined;
}, {
    itemType: "treatment" | "doctor" | "hospital" | "community" | "destination" | "teamMember" | "calculatorProcedure";
    action: "create" | "update" | "delete" | "toggleActive";
    item: Record<string, unknown>;
    itemId?: string | undefined;
}>;
export type ManageItemActionDTO = z.infer<typeof ManageItemActionDTO>;
//# sourceMappingURL=pageCms.d.ts.map