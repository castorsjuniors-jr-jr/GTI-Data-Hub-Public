export type ProcessGteInputType = {
  formSubmission: string;
};

export type EvidenceItemStatusType = 'provided' | 'unclear' | 'missing';

export type EvidenceItemType = {
  label: string;
  status: EvidenceItemStatusType;
  note: string;
};

export type EvidenceReadinessType = 'insufficient' | 'partial' | 'ready_for_review';

export type EvidenceObjectType = {
  summary: string;
  readiness: EvidenceReadinessType;
  items: EvidenceItemType[];
};

export type ProcessGteOutputType = {
  gte_title: string;
  experience_type_code: string;
  primary_theme: string;
  sub_family: string;
  standard_experience_type: string;
  classification_confidence: string;
  organization_name: string;
  destination_name: string;
  location_mode: string;
  country_code: string;
  region_name: string;
  latitude: number | null;
  longitude: number | null;
  duration_min_minutes: number | null;
  duration_max_minutes: number | null;
  guidance_mode: string;
  booking_mode: string;
  booking_url: string;
  languages_available: string[];
  seasonality: string;
  accessibility_notes: string;
  sustainability_summary: string;
  object_type: string;
  objects_required: string[];
  standardization_potential: string;
  record_status: 'raw' | 'normalized' | 'reviewed' | 'validated' | 'published';
  review_status: 'pending' | 'in_review' | 'accepted' | 'rejected' | 'needs_more_evidence';
  prerequisite_status: 'not_checked' | 'scan' | 'seal' | 'other_certification' | 'missing';
  publication_status: 'draft' | 'ready_for_guide' | 'published' | 'archived';
  evidence_strength: 'weak' | 'mixed' | 'strong';
  evidence: EvidenceObjectType;
  fields_missing: string[];
  fields_ambiguous: string[];
  next_data_to_collect: string[];
  review_note: string;
  validation_rationale: string;
  priority_data_gaps: string[];
  evidence_needed: string[];
  internal_comment: string;
  internal_structured_summary: string;
  guide_card_draft: string;
};

export type SaveGteInputType = {
  gteTitle?: string;
  gteShortDescription?: string;
  internalStructuredSummary?: string;
  guideCardDraft?: string;
  experienceTypeCode?: string;
  primaryTheme?: string;
  subFamily?: string;
  standardExperienceType?: string;
  classificationConfidence?: string;
  organizationName?: string;
  destinationName?: string;
  locationMode?: string;
  countryCode?: string;
  regionName?: string;
  latitude?: string;
  longitude?: string;
  durationMinMinutes?: number | null;
  durationMaxMinutes?: number | null;
  guidanceMode?: string;
  bookingMode?: string;
  bookingUrl?: string;
  languagesAvailable?: string;
  seasonality?: string;
  accessibilityNotes?: string;
  sustainabilitySummary?: string;
  objectType?: string;
  objectsRequired?: string;
  standardizationPotential?: string;
  recordStatus?: 'raw' | 'normalized' | 'reviewed' | 'validated' | 'published';
  reviewStatus?: 'pending' | 'in_review' | 'accepted' | 'rejected' | 'needs_more_evidence';
  prerequisiteStatus?: 'not_checked' | 'scan' | 'seal' | 'other_certification' | 'missing';
  publicationStatus?: 'draft' | 'ready_for_guide' | 'published' | 'archived';
  evidenceStrength?: 'weak' | 'mixed' | 'strong';
  evidenceObject?: string;
  reviewNote?: string;
  validationRationale?: string;
  rawLabelsOrBrands?: string;
  rawContactName?: string;
  rawPhone?: string;
  rawEmail?: string;
  sourceUrl?: string;
  rawOfferSummary?: string;
  rawCommentGti?: string;
};

export type SaveGteOutputType = {
  success: boolean;
  id: number;
};

export type GetGteEntriesOutputType = {
  entries: Array<{
    id: number;
    gteId?: string;
    gteTitle?: string;
    gteShortDescription?: string;
    internalStructuredSummary?: string;
    guideCardDraft?: string;
    experienceTypeCode?: string;
    primaryTheme?: string;
    subFamily?: string;
    standardExperienceType?: string;
    classificationConfidence?: string;
    organizationName?: string;
    destinationName?: string;
    locationMode?: string;
    countryCode?: string;
    regionName?: string;
    latitude?: string;
    longitude?: string;
    durationMinMinutes?: number;
    durationMaxMinutes?: number;
    guidanceMode?: string;
    bookingMode?: string;
    bookingUrl?: string;
    languagesAvailable?: string;
    seasonality?: string;
    accessibilityNotes?: string;
    sustainabilitySummary?: string;
    objectType?: string;
    objectsRequired?: string;
    standardizationPotential?: string;
    recordStatus?: 'raw' | 'normalized' | 'reviewed' | 'validated' | 'published';
    reviewStatus?: 'pending' | 'in_review' | 'accepted' | 'rejected' | 'needs_more_evidence';
    prerequisiteStatus?: 'not_checked' | 'scan' | 'seal' | 'other_certification' | 'missing';
    publicationStatus?: 'draft' | 'ready_for_guide' | 'published' | 'archived';
    evidenceStrength?: 'weak' | 'mixed' | 'strong';
    evidenceObject?: string;
    evidence?: EvidenceObjectType;
    reviewNote?: string;
    validationRationale?: string;
    rawLabelsOrBrands?: string;
    rawContactName?: string;
    rawPhone?: string;
    rawEmail?: string;
    sourceUrl?: string;
    rawOfferSummary?: string;
    rawCommentGti?: string;
  }>;
};

const STORAGE_KEY = 'gti-data-hub.entries';
let memoryEntries: GetGteEntriesOutputType['entries'] = [];

function hasLocalStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readEntries() {
  if (hasLocalStorage()) {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [] as GetGteEntriesOutputType['entries'];
    }

    try {
      return JSON.parse(raw) as GetGteEntriesOutputType['entries'];
    } catch {
      return [] as GetGteEntriesOutputType['entries'];
    }
  }

  return memoryEntries;
}

function writeEntries(entries: GetGteEntriesOutputType['entries']) {
  memoryEntries = entries;
  if (hasLocalStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }
}

function firstMatch(input: string, labels: string[]) {
  for (const label of labels) {
    const regex = new RegExp(`${label}\\s*[:\\-]\\s*(.+)`, 'i');
    const match = input.match(regex);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return '';
}

function parseList(value: string) {
  if (!value) {
    return [] as string[];
  }

  return value
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function inferTheme(input: string) {
  const lower = input.toLowerCase();
  if (/(randonn|forêt|nature|sentier|montagne)/.test(lower)) return ['Nature', 'Randonnée', 'Expérience outdoor'];
  if (/(vin|dégust|gastronom|table|saveur)/.test(lower)) return ['Gastronomie', 'Dégustation', 'Expérience culinaire'];
  if (/(patrimoin|visite|culture|musée|village)/.test(lower)) return ['Patrimoine', 'Visite', 'Découverte culturelle'];
  if (/(mer|bateau|plage|naut)/.test(lower)) return ['Nautisme', 'Sortie en mer', 'Expérience nautique'];
  return ['Découverte', 'Expérience touristique', 'Expérience standardisée'];
}

function inferTypeCode(input: string) {
  const lower = input.toLowerCase();
  if (/(séjour|circuit)/.test(lower)) return 'SEJOUR';
  if (/(atelier)/.test(lower)) return 'ATELIER';
  if (/(visite)/.test(lower)) return 'VISITE';
  if (/(dégust|gastronom)/.test(lower)) return 'GASTRO';
  if (/(randonn|forêt|nature|sentier)/.test(lower)) return 'NATURE';
  return 'GTE';
}

function inferObjectType(input: string) {
  return /(séjour|circuit)/i.test(input) ? 'séjour' : 'expérience unitaire';
}

function parseDuration(value: string) {
  if (!value) {
    return { min: null, max: null };
  }

  const hourMatch = value.match(/(\d+)\s*h/i);
  const minMatch = value.match(/(\d+)\s*min/i);
  const digits = value.match(/\d+/g)?.map(Number) ?? [];

  if (digits.length >= 2) {
    return { min: digits[0], max: digits[1] };
  }

  if (hourMatch) {
    const minutes = Number(hourMatch[1]) * 60;
    return { min: minutes, max: minutes };
  }

  if (minMatch) {
    return { min: Number(minMatch[1]), max: Number(minMatch[1]) };
  }

  return { min: digits[0] ?? null, max: null };
}

function hasObservedText(value: string) {
  return Boolean(value && value !== 'non renseigné');
}

function buildEvidenceItems({
  organizationName,
  destinationName,
  description,
  durationMin,
  bookingUrl,
  sustainability,
}: {
  organizationName: string;
  destinationName: string;
  description: string;
  durationMin: number | null;
  bookingUrl: string;
  sustainability: string;
}): EvidenceItemType[] {
  const descriptionStatus: EvidenceItemStatusType =
    !hasObservedText(description) ? 'missing' :
    description.length < 60 ? 'unclear' :
    'provided';

  return [
    {
      label: 'Ancrage opérateur',
      status: hasObservedText(organizationName) ? 'provided' : 'missing',
      note: hasObservedText(organizationName)
        ? 'Nom de la structure opératrice observé dans l’entrée.'
        : 'Nom de la structure opératrice non confirmé.',
    },
    {
      label: 'Ancrage territorial',
      status: hasObservedText(destinationName) ? 'provided' : 'missing',
      note: hasObservedText(destinationName)
        ? 'Destination ou commune repérée dans l’entrée.'
        : 'Ancrage territorial insuffisamment documenté.',
    },
    {
      label: 'Description factuelle',
      status: descriptionStatus,
      note:
        descriptionStatus === 'provided'
          ? 'Description suffisamment factuelle pour une première lecture.'
          : descriptionStatus === 'unclear'
          ? 'Description présente mais encore trop courte ou générique pour une revue solide.'
          : 'Description factuelle absente.',
    },
    {
      label: 'Durée observée',
      status: durationMin != null ? 'provided' : 'missing',
      note: durationMin != null
        ? 'Durée minimale observée dans l’entrée.'
        : 'Durée non confirmée.',
    },
    {
      label: 'Modalité de réservation',
      status: hasObservedText(bookingUrl) ? 'provided' : 'missing',
      note: hasObservedText(bookingUrl)
        ? 'Lien ou référence de réservation présent.'
        : 'Aucun lien ou mode de réservation exploitable.',
    },
    {
      label: 'Éléments de durabilité',
      status: hasObservedText(sustainability) ? 'unclear' : 'missing',
      note: hasObservedText(sustainability)
        ? 'Une mention de durabilité existe, mais elle reste déclarative à ce stade.'
        : 'Aucun élément exploitable de durabilité n’est documenté.',
    },
  ];
}

function buildEvidenceObject(
  items: EvidenceItemType[],
  priorityDataGaps: string[],
  classificationConfidence: string,
): EvidenceObjectType {
  const provided = items.filter((item) => item.status === 'provided').map((item) => item.label.toLowerCase());
  const unclear = items.filter((item) => item.status === 'unclear').map((item) => item.label.toLowerCase());
  const missing = items.filter((item) => item.status === 'missing').map((item) => item.label.toLowerCase());

  const readiness: EvidenceReadinessType =
    priorityDataGaps.length > 0 ? 'insufficient' :
    unclear.length > 0 || missing.length > 0 || classificationConfidence !== 'élevé' ? 'partial' :
    'ready_for_review';

  const summaryParts = [
    readiness === 'insufficient'
      ? 'Base probante insuffisante pour une revue crédible.'
      : readiness === 'partial'
      ? 'Base probante partielle, exploitable pour une revue prudente.'
      : 'Base probante structurée pour une revue humaine.',
    provided.length > 0 ? `Éléments observés : ${provided.join(', ')}.` : '',
    unclear.length > 0 ? `Éléments à confirmer : ${unclear.join(', ')}.` : '',
    missing.length > 0 ? `Éléments absents : ${missing.join(', ')}.` : '',
    classificationConfidence !== 'élevé' ? 'La classification reste à confirmer.' : '',
  ].filter(Boolean);

  return {
    summary: summaryParts.join(' '),
    readiness,
    items,
  };
}

function buildInternalStructuredSummary(result: ProcessGteOutputType, description: string) {
  return [
    `## ${result.gte_title}`,
    '',
    `**Classification** : ${result.standard_experience_type}`,
    `**Confiance** : ${result.classification_confidence}`,
    `**Organisation** : ${result.organization_name}`,
    `**Ancrage territorial** : ${result.destination_name} (${result.region_name})`,
    `**Modalités observées** : ${description}`,
    `**Base probante** : ${result.evidence.summary}`,
    '',
    `**Vigilances** : ${result.validation_rationale}`,
    '',
    '### Manques de structuration',
    firstNonEmpty([
      result.priority_data_gaps.join(', '),
      result.fields_missing.join(', '),
      'non renseigné',
    ]),
  ].join('\n');
}

function buildGuideCardDraft(result: ProcessGteOutputType, description: string) {
  return [
    `## ${result.gte_title}`,
    '',
    `**Type** : ${result.standard_experience_type}`,
    `**Résumé** : ${description}`,
    `**Ancrage territorial** : ${result.destination_name}`,
    `**Modalités principales** : ${firstNonEmpty([
      result.duration_min_minutes ? `durée indicative ${result.duration_min_minutes} min` : '',
      result.booking_mode !== 'à confirmer' ? `réservation ${result.booking_mode}` : '',
      result.guidance_mode,
    ])}`,
    `**Lecture durable prudente** : ${result.sustainability_summary}`,
    `**Statut** : brouillon guide`,
  ].join('\n');
}

function firstNonEmpty(values: string[]) {
  return values.find((value) => value && value !== 'non renseigné') ?? 'non renseigné';
}

function buildEvidenceNeeded(
  fieldsMissing: string[],
  bookingUrl: string,
  classificationConfidence: string,
  evidenceObject: EvidenceObjectType,
) {
  const needed = new Set<string>();

  if (fieldsMissing.includes('organization_name')) needed.add('Nom de la structure opératrice');
  if (fieldsMissing.includes('destination_name')) needed.add('Localisation ou commune précise');
  if (fieldsMissing.includes('description')) needed.add('Description factuelle de l’expérience');
  if (fieldsMissing.includes('duration_min_minutes')) needed.add('Durée confirmée de l’expérience');
  if (bookingUrl === 'non renseigné') needed.add('Modalités ou lien de réservation');
  if (classificationConfidence !== 'élevé') needed.add('Éléments descriptifs permettant de confirmer la classification');
  if (evidenceObject.items.some((item) => item.label === 'Description factuelle' && item.status === 'unclear')) {
    needed.add('Description plus précise du déroulé de l’expérience');
  }
  if (evidenceObject.items.some((item) => item.label === 'Éléments de durabilité' && item.status !== 'provided')) {
    needed.add('Éléments vérifiables sur la durabilité');
  }

  return Array.from(needed);
}

export async function processGte({ formSubmission }: ProcessGteInputType): Promise<ProcessGteOutputType> {
  const [primaryTheme, subFamily, standardExperienceType] = inferTheme(formSubmission);
  const duration = parseDuration(firstMatch(formSubmission, ['Durée', 'Duration']));
  const gteTitle = firstNonEmpty([
    firstMatch(formSubmission, ['Nom', 'Titre', 'GTE', 'Expérience']),
    formSubmission.split('\n').find((line) => line.trim())?.trim() ?? '',
    'Expérience GTI à qualifier',
  ]);
  const organizationName = firstNonEmpty([
    firstMatch(formSubmission, ['Organisation', 'Organisme', 'Structure']),
    'non renseigné',
  ]);
  const destinationName = firstNonEmpty([
    firstMatch(formSubmission, ['Destination', 'Lieu', 'Commune']),
    'Corse',
  ]);
  const languages = parseList(firstMatch(formSubmission, ['Langues', 'Langues disponibles'])) || ['français'];
  const bookingUrl = firstMatch(formSubmission, ['Réservation', 'Booking URL', 'URL']) || 'non renseigné';
  const accessibility = firstMatch(formSubmission, ['Accessibilité', 'Accessibilite']) || 'non renseigné';
  const sustainability = firstMatch(formSubmission, ['Durabilité', 'Durabilite', 'Sustainability']) || 'non renseigné';
  const description = firstNonEmpty([
    firstMatch(formSubmission, ['Description', 'Résumé', 'Resume']),
    formSubmission.trim().slice(0, 240),
  ]);

  const fieldsMissing = [
    !organizationName || organizationName === 'non renseigné' ? 'organization_name' : '',
    !destinationName || destinationName === 'non renseigné' ? 'destination_name' : '',
    !description || description === 'non renseigné' ? 'description' : '',
    !duration.min ? 'duration_min_minutes' : '',
  ].filter(Boolean);

  const fieldsAmbiguous = [
    bookingUrl === 'non renseigné' ? 'booking_url' : '',
    accessibility === 'non renseigné' ? 'accessibility_notes' : '',
  ].filter(Boolean);

  const classificationConfidence = fieldsMissing.length <= 1 ? 'élevé' : fieldsMissing.length <= 3 ? 'moyen' : 'faible';
  const priorityDataGaps = fieldsMissing.slice(0, 3);
  const evidenceItems = buildEvidenceItems({
    organizationName,
    destinationName,
    description,
    durationMin: duration.min,
    bookingUrl,
    sustainability,
  });
  const evidence = buildEvidenceObject(evidenceItems, priorityDataGaps, classificationConfidence);
  const evidenceNeeded = buildEvidenceNeeded(fieldsMissing, bookingUrl, classificationConfidence, evidence);
  const reviewStatus =
    evidence.readiness === 'insufficient' ? 'needs_more_evidence' :
    evidence.readiness === 'partial' ? 'in_review' :
    'pending';
  const validationRationale =
    evidence.readiness === 'insufficient'
      ? 'Validation non proposée à ce stade : la base probante reste insuffisante sur plusieurs éléments clés.'
      : evidence.readiness === 'partial'
      ? 'La fiche peut entrer en revue, mais plusieurs éléments restent à confirmer avant toute validation.'
      : 'La base probante observée est structurée pour une revue humaine, sans décision finale automatique.';
  const reviewNote =
    evidence.readiness === 'insufficient'
      ? `Revue initiale : base probante insuffisante, compléter ${evidenceNeeded.join(', ')}.`
      : evidence.readiness === 'partial'
      ? `Revue initiale : base probante partielle, confirmer ${evidenceNeeded.join(', ')}.`
      : 'Revue initiale : éléments structurés pour une revue humaine prudente.';

  const result: ProcessGteOutputType = {
    gte_title: gteTitle,
    experience_type_code: inferTypeCode(formSubmission),
    primary_theme: primaryTheme,
    sub_family: subFamily,
    standard_experience_type: standardExperienceType,
    classification_confidence: classificationConfidence,
    organization_name: organizationName,
    destination_name: destinationName,
    location_mode: 'lieu fixe ou zone à confirmer',
    country_code: 'FR',
    region_name: 'Corse',
    latitude: null,
    longitude: null,
    duration_min_minutes: duration.min,
    duration_max_minutes: duration.max,
    guidance_mode: /guide|guidée|accompagn/i.test(formSubmission) ? 'guidé' : 'autonome ou non renseigné',
    booking_mode: bookingUrl !== 'non renseigné' ? 'en ligne' : 'à confirmer',
    booking_url: bookingUrl,
    languages_available: languages.length > 0 ? languages : ['français'],
    seasonality: firstMatch(formSubmission, ['Saisonnalité', 'Saison']) || 'non renseigné',
    accessibility_notes: accessibility,
    sustainability_summary: sustainability,
    object_type: inferObjectType(formSubmission),
    objects_required: ['fiche_gte'],
    standardization_potential: fieldsMissing.length <= 1 ? 'fort' : fieldsMissing.length <= 3 ? 'moyen' : 'faible',
    record_status: 'normalized',
    review_status: reviewStatus,
    prerequisite_status: 'not_checked',
    publication_status: 'draft',
    evidence_strength:
      evidence.readiness === 'insufficient' ? 'weak' :
      evidence.readiness === 'partial' ? 'mixed' :
      'strong',
    evidence,
    fields_missing: fieldsMissing,
    fields_ambiguous: fieldsAmbiguous,
    next_data_to_collect: evidenceNeeded.length > 0 ? evidenceNeeded : fieldsMissing,
    review_note: reviewNote,
    validation_rationale: validationRationale,
    priority_data_gaps: priorityDataGaps,
    evidence_needed: evidenceNeeded,
    internal_comment: 'Mock local : sortie générée sans backend Zite ni appel OpenAI.',
    internal_structured_summary: '',
    guide_card_draft: '',
  };

  result.internal_structured_summary = buildInternalStructuredSummary(result, description);
  result.guide_card_draft = buildGuideCardDraft(result, description);

  return result;
}

export async function saveGte(input: SaveGteInputType): Promise<SaveGteOutputType> {
  const entries = readEntries();
  const id = (entries[0]?.id ?? 0) + 1;
  const newEntry = {
    id,
    ...input,
  };

  writeEntries([newEntry, ...entries]);
  return { success: true, id };
}

export async function getGteEntries(_: Record<string, unknown> = {}): Promise<GetGteEntriesOutputType> {
  const entries = readEntries().map((entry) => {
    let evidence: EvidenceObjectType | undefined;

    if (typeof entry.evidenceObject === 'string') {
      try {
        evidence = JSON.parse(entry.evidenceObject) as EvidenceObjectType;
      } catch {
        evidence = undefined;
      }
    }

    return {
      ...entry,
      evidence,
    };
  });

  return { entries };
}
