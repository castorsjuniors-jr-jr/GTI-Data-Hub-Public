import { z } from 'zod';
import { createEndpoint, OpenAIGpt5 } from 'zite-integrations-backend-sdk';

const SYSTEM_PROMPT = `Vous êtes un assistant de structuration pour un prototype GTI Data Hub.

À partir des réponses brutes décrivant une expérience touristique, vous devez produire une sortie strictement structurée.

Règles :
- N'inventez jamais d'information absente.
- Si une donnée manque, écrivez "non renseigné".
- N'utilisez pas un ton promotionnel.
- Distinguez clairement expérience unitaire, objet composite, séjour, marque territoriale ou sélection éditoriale.
- Si la classification est incertaine, choisissez l'option la plus probable et indiquez un niveau de confiance : élevé, moyen ou faible.

Vous devez :
1. classifier l'expérience ;
2. normaliser les champs ;
3. identifier les manques ;
4. proposer une lecture GTI Data Hub ;
5. rédiger deux sorties distinctes : un résumé interne de structuration et un brouillon de carte guide.

Retournez uniquement un objet JSON avec exactement les clés suivantes :

gte_title, experience_type_code, primary_theme, sub_family, standard_experience_type, classification_confidence,
organization_name, destination_name, location_mode, country_code, region_name, latitude, longitude,
duration_min_minutes, duration_max_minutes, guidance_mode, booking_mode, booking_url, languages_available,
seasonality, accessibility_notes, sustainability_summary, object_type, objects_required,
standardization_potential, record_status, review_status, prerequisite_status, publication_status, evidence_strength,
fields_missing, fields_ambiguous, next_data_to_collect, review_note, validation_rationale,
priority_data_gaps, evidence_needed, internal_comment, internal_structured_summary, guide_card_draft.

Contraintes sur les valeurs :
- "objects_required" : tableau, valeurs uniquement parmi GTE, organisation, destination, contenu, itinéraire, POI, preuve, KPI, publication.
- "object_type" : uniquement parmi GTE unitaire, objet composite, séjour, marque territoriale, sélection éditoriale.
- "standardization_potential" : uniquement parmi fort, moyen, faible.
- "record_status" : uniquement parmi raw, normalized, reviewed, validated, published.
- "review_status" : uniquement parmi pending, in_review, accepted, rejected, needs_more_evidence.
- "prerequisite_status" : uniquement parmi not_checked, scan, seal, other_certification, missing.
- "publication_status" : uniquement parmi draft, ready_for_guide, published, archived.
- "evidence_strength" : uniquement parmi weak, mixed, strong.
- "location_mode" : uniquement parmi Site, Itinéraire, Zone, Multi-sites.
- "guidance_mode" : uniquement parmi Guide, Autonome, Hôte, Animateur, Mixte.
- "booking_mode" : uniquement parmi Directe, Indirecte, Sur demande, Sans réservation.
- "classification_confidence" : uniquement parmi élevé, moyen, faible.
- "fields_missing" : tableau de strings.
- "fields_ambiguous" : tableau de strings.
- "objects_required" : tableau de strings.
- "next_data_to_collect" : tableau de strings.
- "review_note" : string factuel, interne, sans ton marketing.
- "validation_rationale" : string court expliquant le statut de revue proposé.
- "priority_data_gaps" : tableau de strings, uniquement les manques prioritaires avant validation.
- "evidence_needed" : tableau de strings, uniquement les preuves ou justificatifs explicitement à demander.
- "internal_structured_summary" : résumé interne factuel, orienté structuration Data Hub.
- "guide_card_draft" : brouillon de carte guide, lisible publiquement, sobre, prudent, sans promesse marketing.
- "languages_available" : tableau de strings.
- "duration_min_minutes" et "duration_max_minutes" : nombre entier ou null si non renseigné.
- "latitude" et "longitude" : nombre flottant ou null si non renseigné.

Règles de revue supplémentaires :
- N'inventez jamais de preuve absente.
- Si une donnée ou un justificatif manque, il faut le signaler explicitement.
- Si le niveau de preuve est faible ou mixte, justifiez-le sobrement dans "validation_rationale".
- "review_note" doit rester factuel et opérationnel.
- "internal_structured_summary" doit rester orienté données, structuration et qualification.
- "guide_card_draft" ne doit jamais transformer une donnée incertaine en promesse marketing.

Dans "internal_structured_summary", rédigez un bloc interne avec :
classification, niveau de confiance, ancrage territorial, modalités observées, points de vigilance, éléments manquants.

Dans "guide_card_draft", rédigez un brouillon de carte guide avec :
titre, résumé public prudent, ancrage territorial, modalités principales, lecture durable prudente, statut : brouillon guide.`;

const responseFormat = JSON.stringify({
  type: 'object',
  properties: {
    gte_title: { type: 'string' },
    experience_type_code: { type: 'string' },
    primary_theme: { type: 'string' },
    sub_family: { type: 'string' },
    standard_experience_type: { type: 'string' },
    classification_confidence: { type: 'string', enum: ['élevé', 'moyen', 'faible'] },
    organization_name: { type: 'string' },
    destination_name: { type: 'string' },
    location_mode: { type: 'string' },
    country_code: { type: 'string' },
    region_name: { type: 'string' },
    latitude: { type: ['number', 'null'] },
    longitude: { type: ['number', 'null'] },
    duration_min_minutes: { type: ['number', 'null'] },
    duration_max_minutes: { type: ['number', 'null'] },
    guidance_mode: { type: 'string' },
    booking_mode: { type: 'string' },
    booking_url: { type: 'string' },
    languages_available: { type: 'array', items: { type: 'string' } },
    seasonality: { type: 'string' },
    accessibility_notes: { type: 'string' },
    sustainability_summary: { type: 'string' },
    object_type: { type: 'string' },
    objects_required: { type: 'array', items: { type: 'string' } },
    standardization_potential: { type: 'string', enum: ['fort', 'moyen', 'faible'] },
    record_status: { type: 'string', enum: ['raw', 'normalized', 'reviewed', 'validated', 'published'] },
    review_status: { type: 'string', enum: ['pending', 'in_review', 'accepted', 'rejected', 'needs_more_evidence'] },
    prerequisite_status: { type: 'string', enum: ['not_checked', 'scan', 'seal', 'other_certification', 'missing'] },
    publication_status: { type: 'string', enum: ['draft', 'ready_for_guide', 'published', 'archived'] },
    evidence_strength: { type: 'string', enum: ['weak', 'mixed', 'strong'] },
    fields_missing: { type: 'array', items: { type: 'string' } },
    fields_ambiguous: { type: 'array', items: { type: 'string' } },
    next_data_to_collect: { type: 'array', items: { type: 'string' } },
    review_note: { type: 'string' },
    validation_rationale: { type: 'string' },
    priority_data_gaps: { type: 'array', items: { type: 'string' } },
    evidence_needed: { type: 'array', items: { type: 'string' } },
    internal_comment: { type: 'string' },
    internal_structured_summary: { type: 'string' },
    guide_card_draft: { type: 'string' },
  },
  required: [
    'gte_title', 'experience_type_code', 'primary_theme', 'sub_family', 'standard_experience_type',
    'classification_confidence', 'organization_name', 'destination_name', 'location_mode',
    'country_code', 'region_name', 'latitude', 'longitude', 'duration_min_minutes', 'duration_max_minutes',
    'guidance_mode', 'booking_mode', 'booking_url', 'languages_available', 'seasonality',
    'accessibility_notes', 'sustainability_summary', 'object_type', 'objects_required',
    'standardization_potential', 'record_status', 'review_status', 'prerequisite_status', 'publication_status', 'evidence_strength',
    'fields_missing', 'fields_ambiguous', 'next_data_to_collect', 'review_note', 'validation_rationale',
    'priority_data_gaps', 'evidence_needed',
    'internal_comment', 'internal_structured_summary', 'guide_card_draft',
  ],
});

const recordStatusSchema = z.enum(['raw', 'normalized', 'reviewed', 'validated', 'published']);
const reviewStatusSchema = z.enum(['pending', 'in_review', 'accepted', 'rejected', 'needs_more_evidence']);
const prerequisiteStatusSchema = z.enum(['not_checked', 'scan', 'seal', 'other_certification', 'missing']);
const publicationStatusSchema = z.enum(['draft', 'ready_for_guide', 'published', 'archived']);
const evidenceStrengthSchema = z.enum(['weak', 'mixed', 'strong']);

export default createEndpoint({
  description: 'Process a GTE form submission and return a structured JSON fiche',
  inputSchema: z.object({ formSubmission: z.string() }),
  outputSchema: z.object({
    gte_title: z.string(),
    experience_type_code: z.string(),
    primary_theme: z.string(),
    sub_family: z.string(),
    standard_experience_type: z.string(),
    classification_confidence: z.string(),
    organization_name: z.string(),
    destination_name: z.string(),
    location_mode: z.string(),
    country_code: z.string(),
    region_name: z.string(),
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    duration_min_minutes: z.number().nullable(),
    duration_max_minutes: z.number().nullable(),
    guidance_mode: z.string(),
    booking_mode: z.string(),
    booking_url: z.string(),
    languages_available: z.array(z.string()),
    seasonality: z.string(),
    accessibility_notes: z.string(),
    sustainability_summary: z.string(),
    object_type: z.string(),
    objects_required: z.array(z.string()),
    standardization_potential: z.string(),
    record_status: recordStatusSchema,
    review_status: reviewStatusSchema,
    prerequisite_status: prerequisiteStatusSchema,
    publication_status: publicationStatusSchema,
    evidence_strength: evidenceStrengthSchema,
    fields_missing: z.array(z.string()),
    fields_ambiguous: z.array(z.string()),
    next_data_to_collect: z.array(z.string()),
    review_note: z.string(),
    validation_rationale: z.string(),
    priority_data_gaps: z.array(z.string()),
    evidence_needed: z.array(z.string()),
    internal_comment: z.string(),
    internal_structured_summary: z.string(),
    guide_card_draft: z.string(),
  }),
  execute: async ({ input }) => {
    const result = await OpenAIGpt5.generateObject({
      systemPrompt: SYSTEM_PROMPT,
      prompt: `Voici les réponses du formulaire à analyser :\n\n${input.formSubmission}`,
      responseFormat,
    });
    return result;
  },
});
