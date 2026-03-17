import { z } from 'zod';
import { createEndpoint, OpenAIGpt5 } from 'zite-integrations-backend-sdk';

const canonicalEvidenceLabels = [
  'Ancrage opérateur',
  'Ancrage territorial',
  'Description factuelle',
  'Durée observée',
  'Modalité de réservation',
  'Éléments de durabilité',
] as const;

type CanonicalEvidenceLabel = (typeof canonicalEvidenceLabels)[number];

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
standardization_potential, record_status, review_status, prerequisite_status, publication_status, evidence_strength, evidence,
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
- "evidence" : objet léger de revue avec les clés "summary", "readiness", "items".
- "evidence.readiness" : uniquement parmi insufficient, partial, ready_for_review.
- "evidence.items" : tableau de 3 à 6 objets maximum avec les clés "label", "status", "note".
- "evidence.items[].label" : utilisez uniquement parmi ${canonicalEvidenceLabels.join(', ')}.
- "evidence.items[].status" : uniquement parmi provided, unclear, missing.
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
- "evidence.summary" : synthèse interne factuelle de la base probante observée.
- "evidence.items[].note" : note courte, factuelle, sans ton marketing.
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
- "review_status", "evidence_strength", "review_note", "validation_rationale", "priority_data_gaps" et "evidence_needed" doivent rester cohérents avec l'objet "evidence".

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
    evidence: {
      type: 'object',
      properties: {
        summary: { type: 'string' },
        readiness: { type: 'string', enum: ['insufficient', 'partial', 'ready_for_review'] },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string', enum: canonicalEvidenceLabels },
              status: { type: 'string', enum: ['provided', 'unclear', 'missing'] },
              note: { type: 'string' },
            },
            required: ['label', 'status', 'note'],
          },
        },
      },
      required: ['summary', 'readiness', 'items'],
    },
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
    'standardization_potential', 'record_status', 'review_status', 'prerequisite_status', 'publication_status', 'evidence_strength', 'evidence',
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

const outputSchema = z.object({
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
  evidence: evidenceObjectSchema,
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
});

type ProcessGteOutput = z.infer<typeof outputSchema>;

const missingPriorityGapByLabel: Record<CanonicalEvidenceLabel, string | null> = {
  'Ancrage opérateur': 'organization_name',
  'Ancrage territorial': 'destination_name',
  'Description factuelle': 'description',
  'Durée observée': 'duration_min_minutes',
  'Modalité de réservation': 'booking_url',
  'Éléments de durabilité': null,
};

function normalizeEvidenceLabel(label: string): string {
  const lower = label.trim().toLowerCase();

  if (/(op[ée]rateur|organisation|organisme|structure)/.test(lower)) return 'Ancrage opérateur';
  if (/(territorial|destination|localisation|commune|lieu)/.test(lower)) return 'Ancrage territorial';
  if (/(description|descriptif|factuel|factuelle|d[ée]roul)/.test(lower)) return 'Description factuelle';
  if (/(dur[ée]e|temps)/.test(lower)) return 'Durée observée';
  if (/(r[ée]servation|booking)/.test(lower)) return 'Modalité de réservation';
  if (/(durabilit|soutenab|responsab|environnement|impact)/.test(lower)) return 'Éléments de durabilité';

  return label;
}

function normalizeEvidenceObject(evidence: ProcessGteOutput['evidence']) {
  return {
    ...evidence,
    summary: evidence.summary.trim(),
    items: evidence.items.map((item) => ({
      ...item,
      label: normalizeEvidenceLabel(item.label),
      note: item.note.trim(),
    })),
  };
}

function buildPriorityDataGapsFromEvidence(
  evidence: ProcessGteOutput['evidence'],
  fallbackPriorityDataGaps: string[],
) {
  const gaps = new Set<string>();

  for (const item of evidence.items) {
    if (item.status !== 'missing') continue;
    const gap = missingPriorityGapByLabel[item.label as CanonicalEvidenceLabel];
    if (gap) gaps.add(gap);
  }

  const derived = Array.from(gaps).slice(0, 3);
  return derived.length > 0 ? derived : fallbackPriorityDataGaps.slice(0, 3);
}

function buildEvidenceNeededFromEvidence(
  evidence: ProcessGteOutput['evidence'],
  classificationConfidence: string,
  fallbackEvidenceNeeded: string[],
) {
  const needed = new Set<string>();

  for (const item of evidence.items) {
    const label = item.label as CanonicalEvidenceLabel;

    if (label === 'Ancrage opérateur' && item.status === 'missing') {
      needed.add('Nom de la structure opératrice');
    }
    if (label === 'Ancrage territorial' && item.status === 'missing') {
      needed.add('Localisation ou commune précise');
    }
    if (label === 'Description factuelle' && item.status === 'missing') {
      needed.add('Description factuelle de l’expérience');
    }
    if (label === 'Description factuelle' && item.status === 'unclear') {
      needed.add('Description plus précise du déroulé de l’expérience');
    }
    if (label === 'Durée observée' && item.status === 'missing') {
      needed.add('Durée confirmée de l’expérience');
    }
    if (label === 'Modalité de réservation' && item.status === 'missing') {
      needed.add('Modalités ou lien de réservation');
    }
    if (label === 'Éléments de durabilité' && item.status !== 'provided') {
      needed.add('Éléments vérifiables sur la durabilité');
    }
  }

  if (classificationConfidence !== 'élevé') {
    needed.add('Éléments descriptifs permettant de confirmer la classification');
  }

  const derived = Array.from(needed);
  return derived.length > 0 ? derived : fallbackEvidenceNeeded;
}

function buildReviewStatusFromEvidence(readiness: ProcessGteOutput['evidence']['readiness']) {
  return readiness === 'insufficient' ? 'needs_more_evidence' :
    readiness === 'partial' ? 'in_review' :
    'pending';
}

function buildEvidenceStrengthFromEvidence(readiness: ProcessGteOutput['evidence']['readiness']) {
  return readiness === 'insufficient' ? 'weak' :
    readiness === 'partial' ? 'mixed' :
    'strong';
}

function buildValidationRationaleFromEvidence(readiness: ProcessGteOutput['evidence']['readiness']) {
  return readiness === 'insufficient'
    ? 'Validation non proposée à ce stade : la base probante reste insuffisante sur plusieurs éléments clés.'
    : readiness === 'partial'
    ? 'La fiche peut entrer en revue, mais plusieurs éléments restent à confirmer avant toute validation.'
    : 'La base probante observée est structurée pour une revue humaine, sans décision finale automatique.';
}

function buildReviewNoteFromEvidence(
  readiness: ProcessGteOutput['evidence']['readiness'],
  evidenceNeeded: string[],
) {
  if (readiness === 'insufficient') {
    return evidenceNeeded.length > 0
      ? `Revue initiale : base probante insuffisante, compléter ${evidenceNeeded.join(', ')}.`
      : 'Revue initiale : base probante insuffisante, compléter les éléments manquants.';
  }

  if (readiness === 'partial') {
    return evidenceNeeded.length > 0
      ? `Revue initiale : base probante partielle, confirmer ${evidenceNeeded.join(', ')}.`
      : 'Revue initiale : base probante partielle, confirmer les éléments encore incertains.';
  }

  return 'Revue initiale : éléments structurés pour une revue humaine prudente.';
}

function normalizeReviewLayer(result: ProcessGteOutput): ProcessGteOutput {
  const evidence = normalizeEvidenceObject(result.evidence);
  const priorityDataGaps = buildPriorityDataGapsFromEvidence(evidence, result.priority_data_gaps);
  const evidenceNeeded = buildEvidenceNeededFromEvidence(
    evidence,
    result.classification_confidence,
    result.evidence_needed,
  );

  return {
    ...result,
    evidence,
    review_status: buildReviewStatusFromEvidence(evidence.readiness),
    evidence_strength: buildEvidenceStrengthFromEvidence(evidence.readiness),
    review_note: buildReviewNoteFromEvidence(evidence.readiness, evidenceNeeded),
    validation_rationale: buildValidationRationaleFromEvidence(evidence.readiness),
    priority_data_gaps: priorityDataGaps,
    evidence_needed: evidenceNeeded,
    next_data_to_collect:
      evidenceNeeded.length > 0 ? evidenceNeeded :
      priorityDataGaps.length > 0 ? priorityDataGaps :
      result.fields_missing.length > 0 ? result.fields_missing :
      result.next_data_to_collect,
  };
}

export default createEndpoint({
  description: 'Process a GTE form submission and return a structured JSON fiche',
  inputSchema: z.object({ formSubmission: z.string() }),
  outputSchema,
  execute: async ({ input }) => {
    const result = outputSchema.parse(await OpenAIGpt5.generateObject({
      systemPrompt: SYSTEM_PROMPT,
      prompt: `Voici les réponses du formulaire à analyser :\n\n${input.formSubmission}`,
      responseFormat,
    }));

    return normalizeReviewLayer(result);
  },
});
