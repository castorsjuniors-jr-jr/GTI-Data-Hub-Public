import { z } from 'zod';
import { createEndpoint, Feuille1 } from 'zite-integrations-backend-sdk';

const recordStatusSchema = z.enum(['raw', 'normalized', 'reviewed', 'validated', 'published']);
const reviewStatusSchema = z.enum(['pending', 'in_review', 'accepted', 'rejected', 'needs_more_evidence']);
const prerequisiteStatusSchema = z.enum(['not_checked', 'scan', 'seal', 'other_certification', 'missing']);
const publicationStatusSchema = z.enum(['draft', 'ready_for_guide', 'published', 'archived']);
const evidenceStrengthSchema = z.enum(['weak', 'mixed', 'strong']);
const evidenceItemStatusSchema = z.enum(['provided', 'unclear', 'missing']);
const evidenceReadinessSchema = z.enum(['insufficient', 'partial', 'ready_for_review']);
const evidenceItemSchema = z.object({
  label: z.string(),
  status: evidenceItemStatusSchema,
  note: z.string(),
});
const evidenceObjectSchema = z.object({
  summary: z.string(),
  readiness: evidenceReadinessSchema,
  items: z.array(evidenceItemSchema),
});

function parseEvidenceObject(value: unknown) {
  if (typeof value !== 'string' || value.trim() === '') {
    return undefined;
  }

  try {
    return evidenceObjectSchema.parse(JSON.parse(value));
  } catch {
    return undefined;
  }
}

export default createEndpoint({
  description: 'Read all GTE source entries from Feuille 1',
  inputSchema: z.object({ offset: z.number().optional(), limit: z.number().optional() }),
  outputSchema: z.object({
    entries: z.array(z.object({
      id: z.number(),
      gteId: z.string().optional(),
      gteTitle: z.string().optional(),
      gteShortDescription: z.string().optional(),
      internalStructuredSummary: z.string().optional(),
      guideCardDraft: z.string().optional(),
      experienceTypeCode: z.string().optional(),
      primaryTheme: z.string().optional(),
      subFamily: z.string().optional(),
      standardExperienceType: z.string().optional(),
      classificationConfidence: z.string().optional(),
      organizationName: z.string().optional(),
      destinationName: z.string().optional(),
      locationMode: z.string().optional(),
      countryCode: z.string().optional(),
      regionName: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      durationMinMinutes: z.number().optional(),
      durationMaxMinutes: z.number().optional(),
      guidanceMode: z.string().optional(),
      bookingMode: z.string().optional(),
      bookingUrl: z.string().optional(),
      languagesAvailable: z.string().optional(),
      seasonality: z.string().optional(),
      accessibilityNotes: z.string().optional(),
      sustainabilitySummary: z.string().optional(),
      objectType: z.string().optional(),
      objectsRequired: z.string().optional(),
      standardizationPotential: z.string().optional(),
      recordStatus: recordStatusSchema.optional(),
      reviewStatus: reviewStatusSchema.optional(),
      prerequisiteStatus: prerequisiteStatusSchema.optional(),
      publicationStatus: publicationStatusSchema.optional(),
      evidenceStrength: evidenceStrengthSchema.optional(),
      evidence: evidenceObjectSchema.optional(),
      reviewNote: z.string().optional(),
      validationRationale: z.string().optional(),
      rawLabelsOrBrands: z.string().optional(),
      rawContactName: z.string().optional(),
      rawPhone: z.string().optional(),
      rawEmail: z.string().optional(),
      sourceUrl: z.string().optional(),
      rawOfferSummary: z.string().optional(),
      rawCommentGti: z.string().optional(),
    })),
  }),
  execute: async ({ input }) => {
    const rows = await Feuille1.findAll({ offset: input.offset ?? 0, limit: input.limit ?? 50 });
    const entries = (rows ?? []).map(r => ({
      id: r.id,
      gteId: r.gteId,
      gteTitle: r.gteTitle,
      gteShortDescription: r.gteShortDescription,
      internalStructuredSummary: r.internalStructuredSummary,
      guideCardDraft: r.guideCardDraft,
      experienceTypeCode: r.experienceTypeCode != null ? String(r.experienceTypeCode) : undefined,
      primaryTheme: r.primaryTheme,
      subFamily: r.subFamily,
      standardExperienceType: r.standardExperienceType,
      classificationConfidence: r.classificationConfidence,
      organizationName: r.organizationName,
      destinationName: r.destinationName,
      locationMode: r.locationMode,
      countryCode: r.countryCode,
      regionName: r.regionName,
      latitude: r.latitude,
      longitude: r.longitude,
      durationMinMinutes: r.durationMinMinutes,
      durationMaxMinutes: r.durationMaxMinutes,
      guidanceMode: r.guidanceMode,
      bookingMode: r.bookingMode,
      bookingUrl: r.bookingUrl,
      languagesAvailable: r.languagesAvailable,
      seasonality: r.seasonality,
      accessibilityNotes: r.accessibilityNotes,
      sustainabilitySummary: r.sustainabilitySummary,
      objectType: r.objectType,
      objectsRequired: r.objectsRequired,
      standardizationPotential: r.standardizationPotential,
      recordStatus: r.recordStatus,
      reviewStatus: r.reviewStatus,
      prerequisiteStatus: r.prerequisiteStatus,
      publicationStatus: r.publicationStatus,
      evidenceStrength: r.evidenceStrength,
      evidence: parseEvidenceObject(r.evidenceObject),
      reviewNote: r.reviewNote,
      validationRationale: r.validationRationale,
      rawLabelsOrBrands: r.rawLabelsOrBrands,
      rawContactName: r.rawContactName,
      rawPhone: r.rawPhone,
      rawEmail: r.rawEmail,
      sourceUrl: r.sourceUrl,
      rawOfferSummary: r.rawOfferSummary,
      rawCommentGti: r.rawCommentGti,
    }));
    return { entries };
  },
});
