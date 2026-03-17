import type { ProcessGteOutputType } from 'zite-endpoints-sdk';
import { Badge } from '@/components/ui/badge';

type QualityState = 'ok' | 'complete' | 'review';

type QualityCheck = {
  key: string;
  label: string;
  state: QualityState;
  detail: string;
};

const stateMeta: Record<QualityState, { label: string; className: string }> = {
  ok: {
    label: 'OK',
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  complete: {
    label: 'À compléter',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  review: {
    label: 'À vérifier',
    className: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  },
};

function hasText(value: string | null | undefined) {
  return Boolean(value && value.trim() && value !== 'non renseigné');
}

function getQualityChecks(fiche: ProcessGteOutputType): QualityCheck[] {
  const hasDestination = hasText(fiche.destination_name);
  const hasOrganization = hasText(fiche.organization_name);
  const hasBookingUrl = hasText(fiche.booking_url);
  const hasBookingMode = hasText(fiche.booking_mode) && fiche.booking_mode !== 'à confirmer';
  const hasCoordinates = fiche.latitude != null && fiche.longitude != null;
  const hasGeographicAnchor = hasDestination || hasText(fiche.region_name) || hasText(fiche.location_mode);
  const hasPriorityGaps = fiche.priority_data_gaps.length > 0;
  const hasEvidenceNeeded = fiche.evidence_needed.length > 0;
  const genericTitle = fiche.gte_title === 'Expérience GTI à qualifier' || !hasText(fiche.gte_title);

  return [
    {
      key: 'title',
      label: 'Titre',
      state: genericTitle ? 'complete' : 'ok',
      detail: genericTitle
        ? 'Titre absent ou encore générique.'
        : 'Titre présent et exploitable pour la fiche.',
    },
    {
      key: 'destination',
      label: 'Destination',
      state: hasDestination ? 'ok' : 'complete',
      detail: hasDestination
        ? 'Destination identifiée dans la fiche.'
        : 'Destination non renseignée dans les données structurées.',
    },
    {
      key: 'organization',
      label: 'Organisation',
      state: hasOrganization ? 'ok' : 'complete',
      detail: hasOrganization
        ? 'Organisation opératrice présente.'
        : 'Organisation absente ou non confirmée.',
    },
    {
      key: 'booking',
      label: 'Réservation',
      state: hasBookingUrl ? 'ok' : hasBookingMode ? 'review' : 'complete',
      detail: hasBookingUrl
        ? 'Lien ou URL de réservation disponible.'
        : hasBookingMode
        ? 'Mode de réservation indiqué, mais sans URL directe.'
        : 'Aucun mode de réservation exploitable pour le moment.',
    },
    {
      key: 'geo',
      label: 'Données géographiques',
      state: hasCoordinates ? 'ok' : hasGeographicAnchor ? 'review' : 'complete',
      detail: hasCoordinates
        ? 'Coordonnées géographiques présentes.'
        : hasGeographicAnchor
        ? 'Ancrage territorial présent, mais sans coordonnées précises.'
        : 'Aucun repère géographique suffisant dans la fiche.',
    },
    {
      key: 'review-priority',
      label: 'Éléments de revue prioritaires',
      state: hasPriorityGaps ? 'complete' : hasEvidenceNeeded ? 'review' : 'ok',
      detail: hasPriorityGaps
        ? 'Des manques prioritaires bloquent encore la validation.'
        : hasEvidenceNeeded
        ? 'La revue demande encore des preuves ou confirmations.'
        : 'Aucun point prioritaire supplémentaire détecté.',
    },
  ];
}

export default function GteQualityChecks({
  fiche,
  title = 'Contrôle qualité de la fiche',
  description,
}: {
  fiche: ProcessGteOutputType;
  title?: string;
  description?: string;
}) {
  const checks = getQualityChecks(fiche);

  return (
    <div className="rounded-md border border-border bg-muted/20 p-4 space-y-3">
      {(title || description) && (
        <div className="space-y-1">
          {title && <h3 className="text-sm font-semibold text-foreground">{title}</h3>}
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      )}

      <div className="space-y-2.5">
        {checks.map(check => {
          const meta = stateMeta[check.state];

          return (
            <div key={check.key} className="flex items-start justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm text-foreground font-medium">{check.label}</p>
                <p className="text-xs text-muted-foreground leading-5">{check.detail}</p>
              </div>
              <Badge variant="outline" className={`shrink-0 border text-xs ${meta.className}`}>
                {meta.label}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}