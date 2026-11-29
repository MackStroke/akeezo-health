import { z } from "zod";
export declare const DestinationProcedureCostSchema: z.ZodObject<{
    procedureName: z.ZodString;
    specialty: z.ZodDefault<z.ZodString>;
    destinationPrice: z.ZodString;
    destinationPriceNum: z.ZodDefault<z.ZodNumber>;
    usUkBenchmarkPrice: z.ZodString;
    usUkBenchmarkPriceNum: z.ZodDefault<z.ZodNumber>;
    savingsPercentage: z.ZodDefault<z.ZodNumber>;
    hospitalStayDays: z.ZodDefault<z.ZodString>;
    totalRecoveryDays: z.ZodDefault<z.ZodString>;
    inclusiveNote: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    specialty: string;
    procedureName: string;
    destinationPrice: string;
    destinationPriceNum: number;
    usUkBenchmarkPrice: string;
    usUkBenchmarkPriceNum: number;
    savingsPercentage: number;
    hospitalStayDays: string;
    totalRecoveryDays: string;
    inclusiveNote: string;
}, {
    procedureName: string;
    destinationPrice: string;
    usUkBenchmarkPrice: string;
    specialty?: string | undefined;
    destinationPriceNum?: number | undefined;
    usUkBenchmarkPriceNum?: number | undefined;
    savingsPercentage?: number | undefined;
    hospitalStayDays?: string | undefined;
    totalRecoveryDays?: string | undefined;
    inclusiveNote?: string | undefined;
}>;
export type DestinationProcedureCost = z.infer<typeof DestinationProcedureCostSchema>;
export declare const DestinationTravelInfoSchema: z.ZodObject<{
    visaTitle: z.ZodDefault<z.ZodString>;
    visaDescription: z.ZodDefault<z.ZodString>;
    visaProcessingDays: z.ZodDefault<z.ZodString>;
    visaDocumentsNeeded: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    flightHubs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    airportPickup: z.ZodDefault<z.ZodString>;
    localTransport: z.ZodDefault<z.ZodString>;
    companionAccommodation: z.ZodDefault<z.ZodString>;
    languageAssistance: z.ZodDefault<z.ZodString>;
    currencyAndPayments: z.ZodDefault<z.ZodString>;
    bestTimeToVisit: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    visaTitle: string;
    visaDescription: string;
    visaProcessingDays: string;
    visaDocumentsNeeded: string[];
    flightHubs: string[];
    airportPickup: string;
    localTransport: string;
    companionAccommodation: string;
    languageAssistance: string;
    currencyAndPayments: string;
    bestTimeToVisit: string;
}, {
    visaTitle?: string | undefined;
    visaDescription?: string | undefined;
    visaProcessingDays?: string | undefined;
    visaDocumentsNeeded?: string[] | undefined;
    flightHubs?: string[] | undefined;
    airportPickup?: string | undefined;
    localTransport?: string | undefined;
    companionAccommodation?: string | undefined;
    languageAssistance?: string | undefined;
    currencyAndPayments?: string | undefined;
    bestTimeToVisit?: string | undefined;
}>;
export type DestinationTravelInfo = z.infer<typeof DestinationTravelInfoSchema>;
export declare const DestinationHospitalRefSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    city: z.ZodString;
    country: z.ZodString;
    image: z.ZodDefault<z.ZodString>;
    rating: z.ZodDefault<z.ZodNumber>;
    accreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    specialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    bedsCount: z.ZodDefault<z.ZodNumber>;
    rankBadge: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    slug: string;
    name: string;
    country: string;
    rating: number;
    city: string;
    image: string;
    accreditations: string[];
    specialties: string[];
    bedsCount: number;
    rankBadge: string;
}, {
    id: string;
    slug: string;
    name: string;
    country: string;
    city: string;
    rating?: number | undefined;
    image?: string | undefined;
    accreditations?: string[] | undefined;
    specialties?: string[] | undefined;
    bedsCount?: number | undefined;
    rankBadge?: string | undefined;
}>;
export type DestinationHospitalRef = z.infer<typeof DestinationHospitalRefSchema>;
export declare const DestinationDoctorRefSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    specialty: z.ZodString;
    hospital: z.ZodString;
    experience: z.ZodDefault<z.ZodString>;
    rating: z.ZodDefault<z.ZodNumber>;
    image: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    slug: string;
    name: string;
    specialty: string;
    rating: number;
    image: string;
    hospital: string;
    experience: string;
}, {
    id: string;
    slug: string;
    name: string;
    specialty: string;
    hospital: string;
    rating?: number | undefined;
    image?: string | undefined;
    experience?: string | undefined;
}>;
export type DestinationDoctorRef = z.infer<typeof DestinationDoctorRefSchema>;
export declare const DestinationFaqSchema: z.ZodObject<{
    question: z.ZodString;
    answer: z.ZodString;
}, "strip", z.ZodTypeAny, {
    question: string;
    answer: string;
}, {
    question: string;
    answer: string;
}>;
export type DestinationFaq = z.infer<typeof DestinationFaqSchema>;
export declare const DestinationCityHubSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    tagline: z.ZodString;
    accessNote: z.ZodDefault<z.ZodString>;
    topSpecialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    hospitalCountLabel: z.ZodOptional<z.ZodString>;
    highlightNote: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    tagline: string;
    accessNote: string;
    topSpecialties: string[];
    highlightNote: string;
    slug?: string | undefined;
    hospitalCountLabel?: string | undefined;
}, {
    name: string;
    tagline: string;
    slug?: string | undefined;
    accessNote?: string | undefined;
    topSpecialties?: string[] | undefined;
    hospitalCountLabel?: string | undefined;
    highlightNote?: string | undefined;
}>;
export type DestinationCityHub = z.infer<typeof DestinationCityHubSchema>;
export declare const DestinationQualityStandardsSchema: z.ZodObject<{
    regulatoryBody: z.ZodDefault<z.ZodString>;
    accreditationBody: z.ZodDefault<z.ZodString>;
    doctorVerificationGuide: z.ZodDefault<z.ZodString>;
    summary: z.ZodDefault<z.ZodString>;
    badges: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    summary: string;
    regulatoryBody: string;
    accreditationBody: string;
    doctorVerificationGuide: string;
    badges: string[];
}, {
    summary?: string | undefined;
    regulatoryBody?: string | undefined;
    accreditationBody?: string | undefined;
    doctorVerificationGuide?: string | undefined;
    badges?: string[] | undefined;
}>;
export type DestinationQualityStandards = z.infer<typeof DestinationQualityStandardsSchema>;
export declare const DestinationSafetyAndPlanningSchema: z.ZodObject<{
    safetySummary: z.ZodDefault<z.ZodString>;
    medicalTourismInsurance: z.ZodDefault<z.ZodString>;
    recoveryAndFollowUp: z.ZodDefault<z.ZodString>;
    risksAndConsiderations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    safetySummary: string;
    medicalTourismInsurance: string;
    recoveryAndFollowUp: string;
    risksAndConsiderations: string[];
}, {
    safetySummary?: string | undefined;
    medicalTourismInsurance?: string | undefined;
    recoveryAndFollowUp?: string | undefined;
    risksAndConsiderations?: string[] | undefined;
}>;
export type DestinationSafetyAndPlanning = z.infer<typeof DestinationSafetyAndPlanningSchema>;
export declare const DestinationTreatmentShowcaseSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    category: z.ZodDefault<z.ZodString>;
    avgCostRange: z.ZodDefault<z.ZodString>;
    savingsPercentage: z.ZodDefault<z.ZodNumber>;
    description: z.ZodDefault<z.ZodString>;
    highlights: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    category: string;
    name: string;
    description: string;
    savingsPercentage: number;
    avgCostRange: string;
    highlights: string[];
    slug?: string | undefined;
}, {
    name: string;
    slug?: string | undefined;
    category?: string | undefined;
    description?: string | undefined;
    savingsPercentage?: number | undefined;
    avgCostRange?: string | undefined;
    highlights?: string[] | undefined;
}>;
export type DestinationTreatmentShowcase = z.infer<typeof DestinationTreatmentShowcaseSchema>;
export declare const DestinationDetailSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    country: z.ZodString;
    slug: z.ZodString;
    flag: z.ZodDefault<z.ZodString>;
    region: z.ZodDefault<z.ZodString>;
    heroImage: z.ZodDefault<z.ZodString>;
    galleryImages: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    title: z.ZodString;
    seoDescription: z.ZodOptional<z.ZodString>;
    headline: z.ZodString;
    subheadline: z.ZodString;
    overviewMarkdown: z.ZodString;
    whyChoosePoints: z.ZodDefault<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        icon: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        description: string;
        icon?: string | undefined;
    }, {
        title: string;
        description: string;
        icon?: string | undefined;
    }>, "many">>;
    metrics: z.ZodObject<{
        accreditedHospitalsCount: z.ZodDefault<z.ZodString>;
        avgSavingsPercentage: z.ZodDefault<z.ZodString>;
        annualMedicalTourists: z.ZodDefault<z.ZodString>;
        visaProcessingTime: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        accreditedHospitalsCount: string;
        avgSavingsPercentage: string;
        annualMedicalTourists: string;
        visaProcessingTime: string;
    }, {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    }>;
    popularProcedures: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    popularTreatmentCards: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        slug: z.ZodOptional<z.ZodString>;
        category: z.ZodDefault<z.ZodString>;
        avgCostRange: z.ZodDefault<z.ZodString>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        description: z.ZodDefault<z.ZodString>;
        highlights: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        category: string;
        name: string;
        description: string;
        savingsPercentage: number;
        avgCostRange: string;
        highlights: string[];
        slug?: string | undefined;
    }, {
        name: string;
        slug?: string | undefined;
        category?: string | undefined;
        description?: string | undefined;
        savingsPercentage?: number | undefined;
        avgCostRange?: string | undefined;
        highlights?: string[] | undefined;
    }>, "many">>;
    costTable: z.ZodDefault<z.ZodArray<z.ZodObject<{
        procedureName: z.ZodString;
        specialty: z.ZodDefault<z.ZodString>;
        destinationPrice: z.ZodString;
        destinationPriceNum: z.ZodDefault<z.ZodNumber>;
        usUkBenchmarkPrice: z.ZodString;
        usUkBenchmarkPriceNum: z.ZodDefault<z.ZodNumber>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalStayDays: z.ZodDefault<z.ZodString>;
        totalRecoveryDays: z.ZodDefault<z.ZodString>;
        inclusiveNote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        specialty: string;
        procedureName: string;
        destinationPrice: string;
        destinationPriceNum: number;
        usUkBenchmarkPrice: string;
        usUkBenchmarkPriceNum: number;
        savingsPercentage: number;
        hospitalStayDays: string;
        totalRecoveryDays: string;
        inclusiveNote: string;
    }, {
        procedureName: string;
        destinationPrice: string;
        usUkBenchmarkPrice: string;
        specialty?: string | undefined;
        destinationPriceNum?: number | undefined;
        usUkBenchmarkPriceNum?: number | undefined;
        savingsPercentage?: number | undefined;
        hospitalStayDays?: string | undefined;
        totalRecoveryDays?: string | undefined;
        inclusiveNote?: string | undefined;
    }>, "many">>;
    cityHubs: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        slug: z.ZodOptional<z.ZodString>;
        tagline: z.ZodString;
        accessNote: z.ZodDefault<z.ZodString>;
        topSpecialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        hospitalCountLabel: z.ZodOptional<z.ZodString>;
        highlightNote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        tagline: string;
        accessNote: string;
        topSpecialties: string[];
        highlightNote: string;
        slug?: string | undefined;
        hospitalCountLabel?: string | undefined;
    }, {
        name: string;
        tagline: string;
        slug?: string | undefined;
        accessNote?: string | undefined;
        topSpecialties?: string[] | undefined;
        hospitalCountLabel?: string | undefined;
        highlightNote?: string | undefined;
    }>, "many">>;
    hospitals: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        city: z.ZodString;
        country: z.ZodString;
        image: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        accreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        specialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        bedsCount: z.ZodDefault<z.ZodNumber>;
        rankBadge: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slug: string;
        name: string;
        country: string;
        rating: number;
        city: string;
        image: string;
        accreditations: string[];
        specialties: string[];
        bedsCount: number;
        rankBadge: string;
    }, {
        id: string;
        slug: string;
        name: string;
        country: string;
        city: string;
        rating?: number | undefined;
        image?: string | undefined;
        accreditations?: string[] | undefined;
        specialties?: string[] | undefined;
        bedsCount?: number | undefined;
        rankBadge?: string | undefined;
    }>, "many">>;
    doctors: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        specialty: z.ZodString;
        hospital: z.ZodString;
        experience: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        image: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        rating: number;
        image: string;
        hospital: string;
        experience: string;
    }, {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        hospital: string;
        rating?: number | undefined;
        image?: string | undefined;
        experience?: string | undefined;
    }>, "many">>;
    travelInfo: z.ZodDefault<z.ZodObject<{
        visaTitle: z.ZodDefault<z.ZodString>;
        visaDescription: z.ZodDefault<z.ZodString>;
        visaProcessingDays: z.ZodDefault<z.ZodString>;
        visaDocumentsNeeded: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        flightHubs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        airportPickup: z.ZodDefault<z.ZodString>;
        localTransport: z.ZodDefault<z.ZodString>;
        companionAccommodation: z.ZodDefault<z.ZodString>;
        languageAssistance: z.ZodDefault<z.ZodString>;
        currencyAndPayments: z.ZodDefault<z.ZodString>;
        bestTimeToVisit: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        visaTitle: string;
        visaDescription: string;
        visaProcessingDays: string;
        visaDocumentsNeeded: string[];
        flightHubs: string[];
        airportPickup: string;
        localTransport: string;
        companionAccommodation: string;
        languageAssistance: string;
        currencyAndPayments: string;
        bestTimeToVisit: string;
    }, {
        visaTitle?: string | undefined;
        visaDescription?: string | undefined;
        visaProcessingDays?: string | undefined;
        visaDocumentsNeeded?: string[] | undefined;
        flightHubs?: string[] | undefined;
        airportPickup?: string | undefined;
        localTransport?: string | undefined;
        companionAccommodation?: string | undefined;
        languageAssistance?: string | undefined;
        currencyAndPayments?: string | undefined;
        bestTimeToVisit?: string | undefined;
    }>>;
    qualityStandards: z.ZodOptional<z.ZodObject<{
        regulatoryBody: z.ZodDefault<z.ZodString>;
        accreditationBody: z.ZodDefault<z.ZodString>;
        doctorVerificationGuide: z.ZodDefault<z.ZodString>;
        summary: z.ZodDefault<z.ZodString>;
        badges: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        summary: string;
        regulatoryBody: string;
        accreditationBody: string;
        doctorVerificationGuide: string;
        badges: string[];
    }, {
        summary?: string | undefined;
        regulatoryBody?: string | undefined;
        accreditationBody?: string | undefined;
        doctorVerificationGuide?: string | undefined;
        badges?: string[] | undefined;
    }>>;
    safetyAndPlanning: z.ZodOptional<z.ZodObject<{
        safetySummary: z.ZodDefault<z.ZodString>;
        medicalTourismInsurance: z.ZodDefault<z.ZodString>;
        recoveryAndFollowUp: z.ZodDefault<z.ZodString>;
        risksAndConsiderations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        safetySummary: string;
        medicalTourismInsurance: string;
        recoveryAndFollowUp: string;
        risksAndConsiderations: string[];
    }, {
        safetySummary?: string | undefined;
        medicalTourismInsurance?: string | undefined;
        recoveryAndFollowUp?: string | undefined;
        risksAndConsiderations?: string[] | undefined;
    }>>;
    faqs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        question: z.ZodString;
        answer: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        question: string;
        answer: string;
    }, {
        question: string;
        answer: string;
    }>, "many">>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    title: string;
    slug: string;
    name: string;
    country: string;
    flag: string;
    region: string;
    heroImage: string;
    galleryImages: string[];
    headline: string;
    subheadline: string;
    overviewMarkdown: string;
    whyChoosePoints: {
        title: string;
        description: string;
        icon?: string | undefined;
    }[];
    metrics: {
        accreditedHospitalsCount: string;
        avgSavingsPercentage: string;
        annualMedicalTourists: string;
        visaProcessingTime: string;
    };
    popularProcedures: string[];
    costTable: {
        specialty: string;
        procedureName: string;
        destinationPrice: string;
        destinationPriceNum: number;
        usUkBenchmarkPrice: string;
        usUkBenchmarkPriceNum: number;
        savingsPercentage: number;
        hospitalStayDays: string;
        totalRecoveryDays: string;
        inclusiveNote: string;
    }[];
    hospitals: {
        id: string;
        slug: string;
        name: string;
        country: string;
        rating: number;
        city: string;
        image: string;
        accreditations: string[];
        specialties: string[];
        bedsCount: number;
        rankBadge: string;
    }[];
    doctors: {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        rating: number;
        image: string;
        hospital: string;
        experience: string;
    }[];
    travelInfo: {
        visaTitle: string;
        visaDescription: string;
        visaProcessingDays: string;
        visaDocumentsNeeded: string[];
        flightHubs: string[];
        airportPickup: string;
        localTransport: string;
        companionAccommodation: string;
        languageAssistance: string;
        currencyAndPayments: string;
        bestTimeToVisit: string;
    };
    faqs: {
        question: string;
        answer: string;
    }[];
    active: boolean;
    seoDescription?: string | undefined;
    popularTreatmentCards?: {
        category: string;
        name: string;
        description: string;
        savingsPercentage: number;
        avgCostRange: string;
        highlights: string[];
        slug?: string | undefined;
    }[] | undefined;
    cityHubs?: {
        name: string;
        tagline: string;
        accessNote: string;
        topSpecialties: string[];
        highlightNote: string;
        slug?: string | undefined;
        hospitalCountLabel?: string | undefined;
    }[] | undefined;
    qualityStandards?: {
        summary: string;
        regulatoryBody: string;
        accreditationBody: string;
        doctorVerificationGuide: string;
        badges: string[];
    } | undefined;
    safetyAndPlanning?: {
        safetySummary: string;
        medicalTourismInsurance: string;
        recoveryAndFollowUp: string;
        risksAndConsiderations: string[];
    } | undefined;
}, {
    id: string;
    title: string;
    slug: string;
    name: string;
    country: string;
    headline: string;
    subheadline: string;
    overviewMarkdown: string;
    metrics: {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    };
    flag?: string | undefined;
    region?: string | undefined;
    heroImage?: string | undefined;
    galleryImages?: string[] | undefined;
    seoDescription?: string | undefined;
    whyChoosePoints?: {
        title: string;
        description: string;
        icon?: string | undefined;
    }[] | undefined;
    popularProcedures?: string[] | undefined;
    popularTreatmentCards?: {
        name: string;
        slug?: string | undefined;
        category?: string | undefined;
        description?: string | undefined;
        savingsPercentage?: number | undefined;
        avgCostRange?: string | undefined;
        highlights?: string[] | undefined;
    }[] | undefined;
    costTable?: {
        procedureName: string;
        destinationPrice: string;
        usUkBenchmarkPrice: string;
        specialty?: string | undefined;
        destinationPriceNum?: number | undefined;
        usUkBenchmarkPriceNum?: number | undefined;
        savingsPercentage?: number | undefined;
        hospitalStayDays?: string | undefined;
        totalRecoveryDays?: string | undefined;
        inclusiveNote?: string | undefined;
    }[] | undefined;
    cityHubs?: {
        name: string;
        tagline: string;
        slug?: string | undefined;
        accessNote?: string | undefined;
        topSpecialties?: string[] | undefined;
        hospitalCountLabel?: string | undefined;
        highlightNote?: string | undefined;
    }[] | undefined;
    hospitals?: {
        id: string;
        slug: string;
        name: string;
        country: string;
        city: string;
        rating?: number | undefined;
        image?: string | undefined;
        accreditations?: string[] | undefined;
        specialties?: string[] | undefined;
        bedsCount?: number | undefined;
        rankBadge?: string | undefined;
    }[] | undefined;
    doctors?: {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        hospital: string;
        rating?: number | undefined;
        image?: string | undefined;
        experience?: string | undefined;
    }[] | undefined;
    travelInfo?: {
        visaTitle?: string | undefined;
        visaDescription?: string | undefined;
        visaProcessingDays?: string | undefined;
        visaDocumentsNeeded?: string[] | undefined;
        flightHubs?: string[] | undefined;
        airportPickup?: string | undefined;
        localTransport?: string | undefined;
        companionAccommodation?: string | undefined;
        languageAssistance?: string | undefined;
        currencyAndPayments?: string | undefined;
        bestTimeToVisit?: string | undefined;
    } | undefined;
    qualityStandards?: {
        summary?: string | undefined;
        regulatoryBody?: string | undefined;
        accreditationBody?: string | undefined;
        doctorVerificationGuide?: string | undefined;
        badges?: string[] | undefined;
    } | undefined;
    safetyAndPlanning?: {
        safetySummary?: string | undefined;
        medicalTourismInsurance?: string | undefined;
        recoveryAndFollowUp?: string | undefined;
        risksAndConsiderations?: string[] | undefined;
    } | undefined;
    faqs?: {
        question: string;
        answer: string;
    }[] | undefined;
    active?: boolean | undefined;
}>;
export type DestinationDetail = z.infer<typeof DestinationDetailSchema>;
export declare const DestinationCardItemSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    country: z.ZodString;
    region: z.ZodEnum<["India Hubs", "Americas", "Asia", "Europe & Middle East"]>;
    flag: z.ZodString;
    image: z.ZodString;
    hospitalCount: z.ZodNumber;
    savingsPercentage: z.ZodNumber;
    visaProcessingDays: z.ZodString;
    flightConnectivity: z.ZodString;
    cityHighlights: z.ZodString;
    popularProcedures: z.ZodArray<z.ZodString, "many">;
    tagline: z.ZodString;
    featured: z.ZodBoolean;
    type: z.ZodEnum<["country", "city"]>;
    active: z.ZodOptional<z.ZodBoolean>;
    verified: z.ZodOptional<z.ZodBoolean>;
    title: z.ZodOptional<z.ZodString>;
    seoDescription: z.ZodOptional<z.ZodString>;
    headline: z.ZodOptional<z.ZodString>;
    subheadline: z.ZodOptional<z.ZodString>;
    heroImage: z.ZodOptional<z.ZodString>;
    overviewMarkdown: z.ZodOptional<z.ZodString>;
    whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodString;
        icon: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        description: string;
        icon?: string | undefined;
    }, {
        title: string;
        description: string;
        icon?: string | undefined;
    }>, "many">>;
    popularTreatmentCards: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        slug: z.ZodOptional<z.ZodString>;
        category: z.ZodDefault<z.ZodString>;
        avgCostRange: z.ZodDefault<z.ZodString>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        description: z.ZodDefault<z.ZodString>;
        highlights: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        category: string;
        name: string;
        description: string;
        savingsPercentage: number;
        avgCostRange: string;
        highlights: string[];
        slug?: string | undefined;
    }, {
        name: string;
        slug?: string | undefined;
        category?: string | undefined;
        description?: string | undefined;
        savingsPercentage?: number | undefined;
        avgCostRange?: string | undefined;
        highlights?: string[] | undefined;
    }>, "many">>;
    costTable: z.ZodOptional<z.ZodArray<z.ZodObject<{
        procedureName: z.ZodString;
        specialty: z.ZodDefault<z.ZodString>;
        destinationPrice: z.ZodString;
        destinationPriceNum: z.ZodDefault<z.ZodNumber>;
        usUkBenchmarkPrice: z.ZodString;
        usUkBenchmarkPriceNum: z.ZodDefault<z.ZodNumber>;
        savingsPercentage: z.ZodDefault<z.ZodNumber>;
        hospitalStayDays: z.ZodDefault<z.ZodString>;
        totalRecoveryDays: z.ZodDefault<z.ZodString>;
        inclusiveNote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        specialty: string;
        procedureName: string;
        destinationPrice: string;
        destinationPriceNum: number;
        usUkBenchmarkPrice: string;
        usUkBenchmarkPriceNum: number;
        savingsPercentage: number;
        hospitalStayDays: string;
        totalRecoveryDays: string;
        inclusiveNote: string;
    }, {
        procedureName: string;
        destinationPrice: string;
        usUkBenchmarkPrice: string;
        specialty?: string | undefined;
        destinationPriceNum?: number | undefined;
        usUkBenchmarkPriceNum?: number | undefined;
        savingsPercentage?: number | undefined;
        hospitalStayDays?: string | undefined;
        totalRecoveryDays?: string | undefined;
        inclusiveNote?: string | undefined;
    }>, "many">>;
    cityHubs: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        slug: z.ZodOptional<z.ZodString>;
        tagline: z.ZodString;
        accessNote: z.ZodDefault<z.ZodString>;
        topSpecialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        hospitalCountLabel: z.ZodOptional<z.ZodString>;
        highlightNote: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        tagline: string;
        accessNote: string;
        topSpecialties: string[];
        highlightNote: string;
        slug?: string | undefined;
        hospitalCountLabel?: string | undefined;
    }, {
        name: string;
        tagline: string;
        slug?: string | undefined;
        accessNote?: string | undefined;
        topSpecialties?: string[] | undefined;
        hospitalCountLabel?: string | undefined;
        highlightNote?: string | undefined;
    }>, "many">>;
    hospitals: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        city: z.ZodString;
        country: z.ZodString;
        image: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        accreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        specialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        bedsCount: z.ZodDefault<z.ZodNumber>;
        rankBadge: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slug: string;
        name: string;
        country: string;
        rating: number;
        city: string;
        image: string;
        accreditations: string[];
        specialties: string[];
        bedsCount: number;
        rankBadge: string;
    }, {
        id: string;
        slug: string;
        name: string;
        country: string;
        city: string;
        rating?: number | undefined;
        image?: string | undefined;
        accreditations?: string[] | undefined;
        specialties?: string[] | undefined;
        bedsCount?: number | undefined;
        rankBadge?: string | undefined;
    }>, "many">>;
    doctors: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        slug: z.ZodString;
        specialty: z.ZodString;
        hospital: z.ZodString;
        experience: z.ZodDefault<z.ZodString>;
        rating: z.ZodDefault<z.ZodNumber>;
        image: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        rating: number;
        image: string;
        hospital: string;
        experience: string;
    }, {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        hospital: string;
        rating?: number | undefined;
        image?: string | undefined;
        experience?: string | undefined;
    }>, "many">>;
    travelInfo: z.ZodOptional<z.ZodObject<{
        visaTitle: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        visaDescription: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        visaProcessingDays: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        visaDocumentsNeeded: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
        flightHubs: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
        airportPickup: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        localTransport: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        companionAccommodation: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        languageAssistance: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        currencyAndPayments: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        bestTimeToVisit: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        visaTitle?: string | undefined;
        visaDescription?: string | undefined;
        visaProcessingDays?: string | undefined;
        visaDocumentsNeeded?: string[] | undefined;
        flightHubs?: string[] | undefined;
        airportPickup?: string | undefined;
        localTransport?: string | undefined;
        companionAccommodation?: string | undefined;
        languageAssistance?: string | undefined;
        currencyAndPayments?: string | undefined;
        bestTimeToVisit?: string | undefined;
    }, {
        visaTitle?: string | undefined;
        visaDescription?: string | undefined;
        visaProcessingDays?: string | undefined;
        visaDocumentsNeeded?: string[] | undefined;
        flightHubs?: string[] | undefined;
        airportPickup?: string | undefined;
        localTransport?: string | undefined;
        companionAccommodation?: string | undefined;
        languageAssistance?: string | undefined;
        currencyAndPayments?: string | undefined;
        bestTimeToVisit?: string | undefined;
    }>>;
    qualityStandards: z.ZodOptional<z.ZodObject<{
        regulatoryBody: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        accreditationBody: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        doctorVerificationGuide: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        summary: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        badges: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    }, "strip", z.ZodTypeAny, {
        summary?: string | undefined;
        regulatoryBody?: string | undefined;
        accreditationBody?: string | undefined;
        doctorVerificationGuide?: string | undefined;
        badges?: string[] | undefined;
    }, {
        summary?: string | undefined;
        regulatoryBody?: string | undefined;
        accreditationBody?: string | undefined;
        doctorVerificationGuide?: string | undefined;
        badges?: string[] | undefined;
    }>>;
    safetyAndPlanning: z.ZodOptional<z.ZodObject<{
        safetySummary: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        medicalTourismInsurance: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        recoveryAndFollowUp: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        risksAndConsiderations: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    }, "strip", z.ZodTypeAny, {
        safetySummary?: string | undefined;
        medicalTourismInsurance?: string | undefined;
        recoveryAndFollowUp?: string | undefined;
        risksAndConsiderations?: string[] | undefined;
    }, {
        safetySummary?: string | undefined;
        medicalTourismInsurance?: string | undefined;
        recoveryAndFollowUp?: string | undefined;
        risksAndConsiderations?: string[] | undefined;
    }>>;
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
}, "strip", z.ZodTypeAny, {
    type: "country" | "city";
    id: string;
    slug: string;
    name: string;
    country: string;
    savingsPercentage: number;
    visaProcessingDays: string;
    image: string;
    tagline: string;
    flag: string;
    region: "Asia" | "India Hubs" | "Americas" | "Europe & Middle East";
    popularProcedures: string[];
    hospitalCount: number;
    flightConnectivity: string;
    cityHighlights: string;
    featured: boolean;
    title?: string | undefined;
    heroImage?: string | undefined;
    galleryImages?: string[] | undefined;
    seoDescription?: string | undefined;
    headline?: string | undefined;
    subheadline?: string | undefined;
    overviewMarkdown?: string | undefined;
    whyChoosePoints?: {
        title: string;
        description: string;
        icon?: string | undefined;
    }[] | undefined;
    metrics?: {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    } | undefined;
    popularTreatmentCards?: {
        category: string;
        name: string;
        description: string;
        savingsPercentage: number;
        avgCostRange: string;
        highlights: string[];
        slug?: string | undefined;
    }[] | undefined;
    costTable?: {
        specialty: string;
        procedureName: string;
        destinationPrice: string;
        destinationPriceNum: number;
        usUkBenchmarkPrice: string;
        usUkBenchmarkPriceNum: number;
        savingsPercentage: number;
        hospitalStayDays: string;
        totalRecoveryDays: string;
        inclusiveNote: string;
    }[] | undefined;
    cityHubs?: {
        name: string;
        tagline: string;
        accessNote: string;
        topSpecialties: string[];
        highlightNote: string;
        slug?: string | undefined;
        hospitalCountLabel?: string | undefined;
    }[] | undefined;
    hospitals?: {
        id: string;
        slug: string;
        name: string;
        country: string;
        rating: number;
        city: string;
        image: string;
        accreditations: string[];
        specialties: string[];
        bedsCount: number;
        rankBadge: string;
    }[] | undefined;
    doctors?: {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        rating: number;
        image: string;
        hospital: string;
        experience: string;
    }[] | undefined;
    travelInfo?: {
        visaTitle?: string | undefined;
        visaDescription?: string | undefined;
        visaProcessingDays?: string | undefined;
        visaDocumentsNeeded?: string[] | undefined;
        flightHubs?: string[] | undefined;
        airportPickup?: string | undefined;
        localTransport?: string | undefined;
        companionAccommodation?: string | undefined;
        languageAssistance?: string | undefined;
        currencyAndPayments?: string | undefined;
        bestTimeToVisit?: string | undefined;
    } | undefined;
    qualityStandards?: {
        summary?: string | undefined;
        regulatoryBody?: string | undefined;
        accreditationBody?: string | undefined;
        doctorVerificationGuide?: string | undefined;
        badges?: string[] | undefined;
    } | undefined;
    safetyAndPlanning?: {
        safetySummary?: string | undefined;
        medicalTourismInsurance?: string | undefined;
        recoveryAndFollowUp?: string | undefined;
        risksAndConsiderations?: string[] | undefined;
    } | undefined;
    faqs?: {
        question: string;
        answer: string;
    }[] | undefined;
    active?: boolean | undefined;
    verified?: boolean | undefined;
}, {
    type: "country" | "city";
    id: string;
    slug: string;
    name: string;
    country: string;
    savingsPercentage: number;
    visaProcessingDays: string;
    image: string;
    tagline: string;
    flag: string;
    region: "Asia" | "India Hubs" | "Americas" | "Europe & Middle East";
    popularProcedures: string[];
    hospitalCount: number;
    flightConnectivity: string;
    cityHighlights: string;
    featured: boolean;
    title?: string | undefined;
    heroImage?: string | undefined;
    galleryImages?: string[] | undefined;
    seoDescription?: string | undefined;
    headline?: string | undefined;
    subheadline?: string | undefined;
    overviewMarkdown?: string | undefined;
    whyChoosePoints?: {
        title: string;
        description: string;
        icon?: string | undefined;
    }[] | undefined;
    metrics?: {
        accreditedHospitalsCount?: string | undefined;
        avgSavingsPercentage?: string | undefined;
        annualMedicalTourists?: string | undefined;
        visaProcessingTime?: string | undefined;
    } | undefined;
    popularTreatmentCards?: {
        name: string;
        slug?: string | undefined;
        category?: string | undefined;
        description?: string | undefined;
        savingsPercentage?: number | undefined;
        avgCostRange?: string | undefined;
        highlights?: string[] | undefined;
    }[] | undefined;
    costTable?: {
        procedureName: string;
        destinationPrice: string;
        usUkBenchmarkPrice: string;
        specialty?: string | undefined;
        destinationPriceNum?: number | undefined;
        usUkBenchmarkPriceNum?: number | undefined;
        savingsPercentage?: number | undefined;
        hospitalStayDays?: string | undefined;
        totalRecoveryDays?: string | undefined;
        inclusiveNote?: string | undefined;
    }[] | undefined;
    cityHubs?: {
        name: string;
        tagline: string;
        slug?: string | undefined;
        accessNote?: string | undefined;
        topSpecialties?: string[] | undefined;
        hospitalCountLabel?: string | undefined;
        highlightNote?: string | undefined;
    }[] | undefined;
    hospitals?: {
        id: string;
        slug: string;
        name: string;
        country: string;
        city: string;
        rating?: number | undefined;
        image?: string | undefined;
        accreditations?: string[] | undefined;
        specialties?: string[] | undefined;
        bedsCount?: number | undefined;
        rankBadge?: string | undefined;
    }[] | undefined;
    doctors?: {
        id: string;
        slug: string;
        name: string;
        specialty: string;
        hospital: string;
        rating?: number | undefined;
        image?: string | undefined;
        experience?: string | undefined;
    }[] | undefined;
    travelInfo?: {
        visaTitle?: string | undefined;
        visaDescription?: string | undefined;
        visaProcessingDays?: string | undefined;
        visaDocumentsNeeded?: string[] | undefined;
        flightHubs?: string[] | undefined;
        airportPickup?: string | undefined;
        localTransport?: string | undefined;
        companionAccommodation?: string | undefined;
        languageAssistance?: string | undefined;
        currencyAndPayments?: string | undefined;
        bestTimeToVisit?: string | undefined;
    } | undefined;
    qualityStandards?: {
        summary?: string | undefined;
        regulatoryBody?: string | undefined;
        accreditationBody?: string | undefined;
        doctorVerificationGuide?: string | undefined;
        badges?: string[] | undefined;
    } | undefined;
    safetyAndPlanning?: {
        safetySummary?: string | undefined;
        medicalTourismInsurance?: string | undefined;
        recoveryAndFollowUp?: string | undefined;
        risksAndConsiderations?: string[] | undefined;
    } | undefined;
    faqs?: {
        question: string;
        answer: string;
    }[] | undefined;
    active?: boolean | undefined;
    verified?: boolean | undefined;
}>;
export interface DestinationCardItem {
    id: string;
    name: string;
    slug: string;
    country: string;
    region: "India Hubs" | "Americas" | "Asia" | "Europe & Middle East";
    flag: string;
    image: string;
    hospitalCount: number;
    savingsPercentage: number;
    visaProcessingDays: string;
    flightConnectivity: string;
    cityHighlights: string;
    popularProcedures: string[];
    tagline: string;
    featured: boolean;
    type: "country" | "city";
    active?: boolean;
    verified?: boolean;
    title?: string;
    seoDescription?: string;
    headline?: string;
    subheadline?: string;
    heroImage?: string;
    overviewMarkdown?: string;
    whyChoosePoints?: {
        title: string;
        description: string;
        icon?: string;
    }[];
    popularTreatmentCards?: DestinationTreatmentShowcase[];
    costTable?: DestinationProcedureCost[];
    cityHubs?: DestinationCityHub[];
    hospitals?: DestinationHospitalRef[];
    doctors?: DestinationDoctorRef[];
    travelInfo?: Partial<DestinationTravelInfo>;
    qualityStandards?: Partial<DestinationQualityStandards>;
    safetyAndPlanning?: Partial<DestinationSafetyAndPlanning>;
    faqs?: DestinationFaq[];
    galleryImages?: string[];
    metrics?: {
        accreditedHospitalsCount?: string;
        avgSavingsPercentage?: string;
        annualMedicalTourists?: string;
        visaProcessingTime?: string;
    };
}
export declare const DestinationLandingPayloadSchema: z.ZodObject<{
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
        name: z.ZodString;
        slug: z.ZodString;
        country: z.ZodString;
        region: z.ZodEnum<["India Hubs", "Americas", "Asia", "Europe & Middle East"]>;
        flag: z.ZodString;
        image: z.ZodString;
        hospitalCount: z.ZodNumber;
        savingsPercentage: z.ZodNumber;
        visaProcessingDays: z.ZodString;
        flightConnectivity: z.ZodString;
        cityHighlights: z.ZodString;
        popularProcedures: z.ZodArray<z.ZodString, "many">;
        tagline: z.ZodString;
        featured: z.ZodBoolean;
        type: z.ZodEnum<["country", "city"]>;
        active: z.ZodOptional<z.ZodBoolean>;
        verified: z.ZodOptional<z.ZodBoolean>;
        title: z.ZodOptional<z.ZodString>;
        seoDescription: z.ZodOptional<z.ZodString>;
        headline: z.ZodOptional<z.ZodString>;
        subheadline: z.ZodOptional<z.ZodString>;
        heroImage: z.ZodOptional<z.ZodString>;
        overviewMarkdown: z.ZodOptional<z.ZodString>;
        whyChoosePoints: z.ZodOptional<z.ZodArray<z.ZodObject<{
            title: z.ZodString;
            description: z.ZodString;
            icon: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            description: string;
            icon?: string | undefined;
        }, {
            title: string;
            description: string;
            icon?: string | undefined;
        }>, "many">>;
        popularTreatmentCards: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            slug: z.ZodOptional<z.ZodString>;
            category: z.ZodDefault<z.ZodString>;
            avgCostRange: z.ZodDefault<z.ZodString>;
            savingsPercentage: z.ZodDefault<z.ZodNumber>;
            description: z.ZodDefault<z.ZodString>;
            highlights: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            category: string;
            name: string;
            description: string;
            savingsPercentage: number;
            avgCostRange: string;
            highlights: string[];
            slug?: string | undefined;
        }, {
            name: string;
            slug?: string | undefined;
            category?: string | undefined;
            description?: string | undefined;
            savingsPercentage?: number | undefined;
            avgCostRange?: string | undefined;
            highlights?: string[] | undefined;
        }>, "many">>;
        costTable: z.ZodOptional<z.ZodArray<z.ZodObject<{
            procedureName: z.ZodString;
            specialty: z.ZodDefault<z.ZodString>;
            destinationPrice: z.ZodString;
            destinationPriceNum: z.ZodDefault<z.ZodNumber>;
            usUkBenchmarkPrice: z.ZodString;
            usUkBenchmarkPriceNum: z.ZodDefault<z.ZodNumber>;
            savingsPercentage: z.ZodDefault<z.ZodNumber>;
            hospitalStayDays: z.ZodDefault<z.ZodString>;
            totalRecoveryDays: z.ZodDefault<z.ZodString>;
            inclusiveNote: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            specialty: string;
            procedureName: string;
            destinationPrice: string;
            destinationPriceNum: number;
            usUkBenchmarkPrice: string;
            usUkBenchmarkPriceNum: number;
            savingsPercentage: number;
            hospitalStayDays: string;
            totalRecoveryDays: string;
            inclusiveNote: string;
        }, {
            procedureName: string;
            destinationPrice: string;
            usUkBenchmarkPrice: string;
            specialty?: string | undefined;
            destinationPriceNum?: number | undefined;
            usUkBenchmarkPriceNum?: number | undefined;
            savingsPercentage?: number | undefined;
            hospitalStayDays?: string | undefined;
            totalRecoveryDays?: string | undefined;
            inclusiveNote?: string | undefined;
        }>, "many">>;
        cityHubs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            slug: z.ZodOptional<z.ZodString>;
            tagline: z.ZodString;
            accessNote: z.ZodDefault<z.ZodString>;
            topSpecialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            hospitalCountLabel: z.ZodOptional<z.ZodString>;
            highlightNote: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            tagline: string;
            accessNote: string;
            topSpecialties: string[];
            highlightNote: string;
            slug?: string | undefined;
            hospitalCountLabel?: string | undefined;
        }, {
            name: string;
            tagline: string;
            slug?: string | undefined;
            accessNote?: string | undefined;
            topSpecialties?: string[] | undefined;
            hospitalCountLabel?: string | undefined;
            highlightNote?: string | undefined;
        }>, "many">>;
        hospitals: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            slug: z.ZodString;
            city: z.ZodString;
            country: z.ZodString;
            image: z.ZodDefault<z.ZodString>;
            rating: z.ZodDefault<z.ZodNumber>;
            accreditations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            specialties: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            bedsCount: z.ZodDefault<z.ZodNumber>;
            rankBadge: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            slug: string;
            name: string;
            country: string;
            rating: number;
            city: string;
            image: string;
            accreditations: string[];
            specialties: string[];
            bedsCount: number;
            rankBadge: string;
        }, {
            id: string;
            slug: string;
            name: string;
            country: string;
            city: string;
            rating?: number | undefined;
            image?: string | undefined;
            accreditations?: string[] | undefined;
            specialties?: string[] | undefined;
            bedsCount?: number | undefined;
            rankBadge?: string | undefined;
        }>, "many">>;
        doctors: z.ZodOptional<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            slug: z.ZodString;
            specialty: z.ZodString;
            hospital: z.ZodString;
            experience: z.ZodDefault<z.ZodString>;
            rating: z.ZodDefault<z.ZodNumber>;
            image: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            slug: string;
            name: string;
            specialty: string;
            rating: number;
            image: string;
            hospital: string;
            experience: string;
        }, {
            id: string;
            slug: string;
            name: string;
            specialty: string;
            hospital: string;
            rating?: number | undefined;
            image?: string | undefined;
            experience?: string | undefined;
        }>, "many">>;
        travelInfo: z.ZodOptional<z.ZodObject<{
            visaTitle: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            visaDescription: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            visaProcessingDays: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            visaDocumentsNeeded: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
            flightHubs: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
            airportPickup: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            localTransport: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            companionAccommodation: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            languageAssistance: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            currencyAndPayments: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            bestTimeToVisit: z.ZodOptional<z.ZodDefault<z.ZodString>>;
        }, "strip", z.ZodTypeAny, {
            visaTitle?: string | undefined;
            visaDescription?: string | undefined;
            visaProcessingDays?: string | undefined;
            visaDocumentsNeeded?: string[] | undefined;
            flightHubs?: string[] | undefined;
            airportPickup?: string | undefined;
            localTransport?: string | undefined;
            companionAccommodation?: string | undefined;
            languageAssistance?: string | undefined;
            currencyAndPayments?: string | undefined;
            bestTimeToVisit?: string | undefined;
        }, {
            visaTitle?: string | undefined;
            visaDescription?: string | undefined;
            visaProcessingDays?: string | undefined;
            visaDocumentsNeeded?: string[] | undefined;
            flightHubs?: string[] | undefined;
            airportPickup?: string | undefined;
            localTransport?: string | undefined;
            companionAccommodation?: string | undefined;
            languageAssistance?: string | undefined;
            currencyAndPayments?: string | undefined;
            bestTimeToVisit?: string | undefined;
        }>>;
        qualityStandards: z.ZodOptional<z.ZodObject<{
            regulatoryBody: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            accreditationBody: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            doctorVerificationGuide: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            summary: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            badges: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
        }, "strip", z.ZodTypeAny, {
            summary?: string | undefined;
            regulatoryBody?: string | undefined;
            accreditationBody?: string | undefined;
            doctorVerificationGuide?: string | undefined;
            badges?: string[] | undefined;
        }, {
            summary?: string | undefined;
            regulatoryBody?: string | undefined;
            accreditationBody?: string | undefined;
            doctorVerificationGuide?: string | undefined;
            badges?: string[] | undefined;
        }>>;
        safetyAndPlanning: z.ZodOptional<z.ZodObject<{
            safetySummary: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            medicalTourismInsurance: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            recoveryAndFollowUp: z.ZodOptional<z.ZodDefault<z.ZodString>>;
            risksAndConsiderations: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
        }, "strip", z.ZodTypeAny, {
            safetySummary?: string | undefined;
            medicalTourismInsurance?: string | undefined;
            recoveryAndFollowUp?: string | undefined;
            risksAndConsiderations?: string[] | undefined;
        }, {
            safetySummary?: string | undefined;
            medicalTourismInsurance?: string | undefined;
            recoveryAndFollowUp?: string | undefined;
            risksAndConsiderations?: string[] | undefined;
        }>>;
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
    }, "strip", z.ZodTypeAny, {
        type: "country" | "city";
        id: string;
        slug: string;
        name: string;
        country: string;
        savingsPercentage: number;
        visaProcessingDays: string;
        image: string;
        tagline: string;
        flag: string;
        region: "Asia" | "India Hubs" | "Americas" | "Europe & Middle East";
        popularProcedures: string[];
        hospitalCount: number;
        flightConnectivity: string;
        cityHighlights: string;
        featured: boolean;
        title?: string | undefined;
        heroImage?: string | undefined;
        galleryImages?: string[] | undefined;
        seoDescription?: string | undefined;
        headline?: string | undefined;
        subheadline?: string | undefined;
        overviewMarkdown?: string | undefined;
        whyChoosePoints?: {
            title: string;
            description: string;
            icon?: string | undefined;
        }[] | undefined;
        metrics?: {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        } | undefined;
        popularTreatmentCards?: {
            category: string;
            name: string;
            description: string;
            savingsPercentage: number;
            avgCostRange: string;
            highlights: string[];
            slug?: string | undefined;
        }[] | undefined;
        costTable?: {
            specialty: string;
            procedureName: string;
            destinationPrice: string;
            destinationPriceNum: number;
            usUkBenchmarkPrice: string;
            usUkBenchmarkPriceNum: number;
            savingsPercentage: number;
            hospitalStayDays: string;
            totalRecoveryDays: string;
            inclusiveNote: string;
        }[] | undefined;
        cityHubs?: {
            name: string;
            tagline: string;
            accessNote: string;
            topSpecialties: string[];
            highlightNote: string;
            slug?: string | undefined;
            hospitalCountLabel?: string | undefined;
        }[] | undefined;
        hospitals?: {
            id: string;
            slug: string;
            name: string;
            country: string;
            rating: number;
            city: string;
            image: string;
            accreditations: string[];
            specialties: string[];
            bedsCount: number;
            rankBadge: string;
        }[] | undefined;
        doctors?: {
            id: string;
            slug: string;
            name: string;
            specialty: string;
            rating: number;
            image: string;
            hospital: string;
            experience: string;
        }[] | undefined;
        travelInfo?: {
            visaTitle?: string | undefined;
            visaDescription?: string | undefined;
            visaProcessingDays?: string | undefined;
            visaDocumentsNeeded?: string[] | undefined;
            flightHubs?: string[] | undefined;
            airportPickup?: string | undefined;
            localTransport?: string | undefined;
            companionAccommodation?: string | undefined;
            languageAssistance?: string | undefined;
            currencyAndPayments?: string | undefined;
            bestTimeToVisit?: string | undefined;
        } | undefined;
        qualityStandards?: {
            summary?: string | undefined;
            regulatoryBody?: string | undefined;
            accreditationBody?: string | undefined;
            doctorVerificationGuide?: string | undefined;
            badges?: string[] | undefined;
        } | undefined;
        safetyAndPlanning?: {
            safetySummary?: string | undefined;
            medicalTourismInsurance?: string | undefined;
            recoveryAndFollowUp?: string | undefined;
            risksAndConsiderations?: string[] | undefined;
        } | undefined;
        faqs?: {
            question: string;
            answer: string;
        }[] | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
    }, {
        type: "country" | "city";
        id: string;
        slug: string;
        name: string;
        country: string;
        savingsPercentage: number;
        visaProcessingDays: string;
        image: string;
        tagline: string;
        flag: string;
        region: "Asia" | "India Hubs" | "Americas" | "Europe & Middle East";
        popularProcedures: string[];
        hospitalCount: number;
        flightConnectivity: string;
        cityHighlights: string;
        featured: boolean;
        title?: string | undefined;
        heroImage?: string | undefined;
        galleryImages?: string[] | undefined;
        seoDescription?: string | undefined;
        headline?: string | undefined;
        subheadline?: string | undefined;
        overviewMarkdown?: string | undefined;
        whyChoosePoints?: {
            title: string;
            description: string;
            icon?: string | undefined;
        }[] | undefined;
        metrics?: {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        } | undefined;
        popularTreatmentCards?: {
            name: string;
            slug?: string | undefined;
            category?: string | undefined;
            description?: string | undefined;
            savingsPercentage?: number | undefined;
            avgCostRange?: string | undefined;
            highlights?: string[] | undefined;
        }[] | undefined;
        costTable?: {
            procedureName: string;
            destinationPrice: string;
            usUkBenchmarkPrice: string;
            specialty?: string | undefined;
            destinationPriceNum?: number | undefined;
            usUkBenchmarkPriceNum?: number | undefined;
            savingsPercentage?: number | undefined;
            hospitalStayDays?: string | undefined;
            totalRecoveryDays?: string | undefined;
            inclusiveNote?: string | undefined;
        }[] | undefined;
        cityHubs?: {
            name: string;
            tagline: string;
            slug?: string | undefined;
            accessNote?: string | undefined;
            topSpecialties?: string[] | undefined;
            hospitalCountLabel?: string | undefined;
            highlightNote?: string | undefined;
        }[] | undefined;
        hospitals?: {
            id: string;
            slug: string;
            name: string;
            country: string;
            city: string;
            rating?: number | undefined;
            image?: string | undefined;
            accreditations?: string[] | undefined;
            specialties?: string[] | undefined;
            bedsCount?: number | undefined;
            rankBadge?: string | undefined;
        }[] | undefined;
        doctors?: {
            id: string;
            slug: string;
            name: string;
            specialty: string;
            hospital: string;
            rating?: number | undefined;
            image?: string | undefined;
            experience?: string | undefined;
        }[] | undefined;
        travelInfo?: {
            visaTitle?: string | undefined;
            visaDescription?: string | undefined;
            visaProcessingDays?: string | undefined;
            visaDocumentsNeeded?: string[] | undefined;
            flightHubs?: string[] | undefined;
            airportPickup?: string | undefined;
            localTransport?: string | undefined;
            companionAccommodation?: string | undefined;
            languageAssistance?: string | undefined;
            currencyAndPayments?: string | undefined;
            bestTimeToVisit?: string | undefined;
        } | undefined;
        qualityStandards?: {
            summary?: string | undefined;
            regulatoryBody?: string | undefined;
            accreditationBody?: string | undefined;
            doctorVerificationGuide?: string | undefined;
            badges?: string[] | undefined;
        } | undefined;
        safetyAndPlanning?: {
            safetySummary?: string | undefined;
            medicalTourismInsurance?: string | undefined;
            recoveryAndFollowUp?: string | undefined;
            risksAndConsiderations?: string[] | undefined;
        } | undefined;
        faqs?: {
            question: string;
            answer: string;
        }[] | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    heroImage: string;
    headline: string;
    subheadline: string;
    searchPlaceholder: string;
    searchGuaranteeText: string;
    topDestinationsTitle: string;
    topDestinationsSubtitle: string;
    allDestinationsTitle: string;
    allDestinationsSubtitle: string;
    freeConsultationTitle: string;
    freeConsultationSubtitle: string;
    freeConsultationBadge: string;
    freeConsultationCtaText: string;
    freeConsultationImage: string;
    freeConsultationCaption: string;
    confidentHealthcareTitle: string;
    confidentHealthcareSubtitle: string;
    confidentHealthcareCtaText: string;
    confidentHealthcareImage: string;
    planAbroadTitle: string;
    planAbroadSubtitle: string;
    planAbroadPrimaryCta: string;
    planAbroadSecondaryCta: string;
    planAbroadImage: string;
    destinations: {
        type: "country" | "city";
        id: string;
        slug: string;
        name: string;
        country: string;
        savingsPercentage: number;
        visaProcessingDays: string;
        image: string;
        tagline: string;
        flag: string;
        region: "Asia" | "India Hubs" | "Americas" | "Europe & Middle East";
        popularProcedures: string[];
        hospitalCount: number;
        flightConnectivity: string;
        cityHighlights: string;
        featured: boolean;
        title?: string | undefined;
        heroImage?: string | undefined;
        galleryImages?: string[] | undefined;
        seoDescription?: string | undefined;
        headline?: string | undefined;
        subheadline?: string | undefined;
        overviewMarkdown?: string | undefined;
        whyChoosePoints?: {
            title: string;
            description: string;
            icon?: string | undefined;
        }[] | undefined;
        metrics?: {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        } | undefined;
        popularTreatmentCards?: {
            category: string;
            name: string;
            description: string;
            savingsPercentage: number;
            avgCostRange: string;
            highlights: string[];
            slug?: string | undefined;
        }[] | undefined;
        costTable?: {
            specialty: string;
            procedureName: string;
            destinationPrice: string;
            destinationPriceNum: number;
            usUkBenchmarkPrice: string;
            usUkBenchmarkPriceNum: number;
            savingsPercentage: number;
            hospitalStayDays: string;
            totalRecoveryDays: string;
            inclusiveNote: string;
        }[] | undefined;
        cityHubs?: {
            name: string;
            tagline: string;
            accessNote: string;
            topSpecialties: string[];
            highlightNote: string;
            slug?: string | undefined;
            hospitalCountLabel?: string | undefined;
        }[] | undefined;
        hospitals?: {
            id: string;
            slug: string;
            name: string;
            country: string;
            rating: number;
            city: string;
            image: string;
            accreditations: string[];
            specialties: string[];
            bedsCount: number;
            rankBadge: string;
        }[] | undefined;
        doctors?: {
            id: string;
            slug: string;
            name: string;
            specialty: string;
            rating: number;
            image: string;
            hospital: string;
            experience: string;
        }[] | undefined;
        travelInfo?: {
            visaTitle?: string | undefined;
            visaDescription?: string | undefined;
            visaProcessingDays?: string | undefined;
            visaDocumentsNeeded?: string[] | undefined;
            flightHubs?: string[] | undefined;
            airportPickup?: string | undefined;
            localTransport?: string | undefined;
            companionAccommodation?: string | undefined;
            languageAssistance?: string | undefined;
            currencyAndPayments?: string | undefined;
            bestTimeToVisit?: string | undefined;
        } | undefined;
        qualityStandards?: {
            summary?: string | undefined;
            regulatoryBody?: string | undefined;
            accreditationBody?: string | undefined;
            doctorVerificationGuide?: string | undefined;
            badges?: string[] | undefined;
        } | undefined;
        safetyAndPlanning?: {
            safetySummary?: string | undefined;
            medicalTourismInsurance?: string | undefined;
            recoveryAndFollowUp?: string | undefined;
            risksAndConsiderations?: string[] | undefined;
        } | undefined;
        faqs?: {
            question: string;
            answer: string;
        }[] | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
    }[];
}, {
    heroImage?: string | undefined;
    headline?: string | undefined;
    subheadline?: string | undefined;
    searchPlaceholder?: string | undefined;
    searchGuaranteeText?: string | undefined;
    topDestinationsTitle?: string | undefined;
    topDestinationsSubtitle?: string | undefined;
    allDestinationsTitle?: string | undefined;
    allDestinationsSubtitle?: string | undefined;
    freeConsultationTitle?: string | undefined;
    freeConsultationSubtitle?: string | undefined;
    freeConsultationBadge?: string | undefined;
    freeConsultationCtaText?: string | undefined;
    freeConsultationImage?: string | undefined;
    freeConsultationCaption?: string | undefined;
    confidentHealthcareTitle?: string | undefined;
    confidentHealthcareSubtitle?: string | undefined;
    confidentHealthcareCtaText?: string | undefined;
    confidentHealthcareImage?: string | undefined;
    planAbroadTitle?: string | undefined;
    planAbroadSubtitle?: string | undefined;
    planAbroadPrimaryCta?: string | undefined;
    planAbroadSecondaryCta?: string | undefined;
    planAbroadImage?: string | undefined;
    destinations?: {
        type: "country" | "city";
        id: string;
        slug: string;
        name: string;
        country: string;
        savingsPercentage: number;
        visaProcessingDays: string;
        image: string;
        tagline: string;
        flag: string;
        region: "Asia" | "India Hubs" | "Americas" | "Europe & Middle East";
        popularProcedures: string[];
        hospitalCount: number;
        flightConnectivity: string;
        cityHighlights: string;
        featured: boolean;
        title?: string | undefined;
        heroImage?: string | undefined;
        galleryImages?: string[] | undefined;
        seoDescription?: string | undefined;
        headline?: string | undefined;
        subheadline?: string | undefined;
        overviewMarkdown?: string | undefined;
        whyChoosePoints?: {
            title: string;
            description: string;
            icon?: string | undefined;
        }[] | undefined;
        metrics?: {
            accreditedHospitalsCount?: string | undefined;
            avgSavingsPercentage?: string | undefined;
            annualMedicalTourists?: string | undefined;
            visaProcessingTime?: string | undefined;
        } | undefined;
        popularTreatmentCards?: {
            name: string;
            slug?: string | undefined;
            category?: string | undefined;
            description?: string | undefined;
            savingsPercentage?: number | undefined;
            avgCostRange?: string | undefined;
            highlights?: string[] | undefined;
        }[] | undefined;
        costTable?: {
            procedureName: string;
            destinationPrice: string;
            usUkBenchmarkPrice: string;
            specialty?: string | undefined;
            destinationPriceNum?: number | undefined;
            usUkBenchmarkPriceNum?: number | undefined;
            savingsPercentage?: number | undefined;
            hospitalStayDays?: string | undefined;
            totalRecoveryDays?: string | undefined;
            inclusiveNote?: string | undefined;
        }[] | undefined;
        cityHubs?: {
            name: string;
            tagline: string;
            slug?: string | undefined;
            accessNote?: string | undefined;
            topSpecialties?: string[] | undefined;
            hospitalCountLabel?: string | undefined;
            highlightNote?: string | undefined;
        }[] | undefined;
        hospitals?: {
            id: string;
            slug: string;
            name: string;
            country: string;
            city: string;
            rating?: number | undefined;
            image?: string | undefined;
            accreditations?: string[] | undefined;
            specialties?: string[] | undefined;
            bedsCount?: number | undefined;
            rankBadge?: string | undefined;
        }[] | undefined;
        doctors?: {
            id: string;
            slug: string;
            name: string;
            specialty: string;
            hospital: string;
            rating?: number | undefined;
            image?: string | undefined;
            experience?: string | undefined;
        }[] | undefined;
        travelInfo?: {
            visaTitle?: string | undefined;
            visaDescription?: string | undefined;
            visaProcessingDays?: string | undefined;
            visaDocumentsNeeded?: string[] | undefined;
            flightHubs?: string[] | undefined;
            airportPickup?: string | undefined;
            localTransport?: string | undefined;
            companionAccommodation?: string | undefined;
            languageAssistance?: string | undefined;
            currencyAndPayments?: string | undefined;
            bestTimeToVisit?: string | undefined;
        } | undefined;
        qualityStandards?: {
            summary?: string | undefined;
            regulatoryBody?: string | undefined;
            accreditationBody?: string | undefined;
            doctorVerificationGuide?: string | undefined;
            badges?: string[] | undefined;
        } | undefined;
        safetyAndPlanning?: {
            safetySummary?: string | undefined;
            medicalTourismInsurance?: string | undefined;
            recoveryAndFollowUp?: string | undefined;
            risksAndConsiderations?: string[] | undefined;
        } | undefined;
        faqs?: {
            question: string;
            answer: string;
        }[] | undefined;
        active?: boolean | undefined;
        verified?: boolean | undefined;
    }[] | undefined;
}>;
export type DestinationLandingPayload = z.infer<typeof DestinationLandingPayloadSchema>;
export declare const DEFAULT_DESTINATIONS_LANDING_PAYLOAD: DestinationLandingPayload;
export declare const ALL_DESTINATIONS: DestinationCardItem[];
export declare const DESTINATION_REGIONS: readonly ["All Destinations", "India Hubs", "Americas", "Asia", "Europe & Middle East"];
export declare const MEXICO_DESTINATION_DETAIL: DestinationDetail;
export declare const INDIA_DESTINATION_DETAIL: DestinationDetail;
export declare const THAILAND_DESTINATION_DETAIL: DestinationDetail;
export declare const TURKEY_DESTINATION_DETAIL: DestinationDetail;
export declare function getDestinationDetail(slug: string, customList?: (DestinationDetail | any)[]): DestinationDetail | undefined;
//# sourceMappingURL=destinations.d.ts.map