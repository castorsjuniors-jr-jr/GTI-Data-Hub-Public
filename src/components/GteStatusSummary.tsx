import type { ReactNode } from 'react';
import type { ProcessGteOutputType } from 'zite-endpoints-sdk';
import { Badge } from '@/components/ui/badge';

type StatusKey =
  | 'record_status'
  | 'review_status'
  | 'prerequisite_status'
  | 'publication_status'
  | 'evidence_strength';

type StatusTone = 'slate' | 'blue' | 'amber' | 'emerald' | 'violet';

type StatusItem = {
  key: StatusKey;
  label: string;
  value: string;
  tone: StatusTone;
};

const toneClasses: Record<StatusTone, string> = {
  slate: 'border-slate-500/30 bg-slate-500/10 text-slate-200',
  blue: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  violet: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
};

const labelClasses: Record<StatusTone, string> = {
  slate: 'text-slate-300',
  blue: 'text-blue-300',
  amber: 'text-amber-300',
  emerald: 'text-emerald-300',
  violet: 'text-violet-300',
};

const valueLabels: Record<StatusKey, Record<string, string>> = {
  record_status: {
    raw: 'Brut',
    normalized: 'Structuré',
    reviewed: 'Revu',
    validated: 'Validé',
    published: 'Publié',
  },
  review_status: {
    pending: 'En attente',
    in_review: 'En revue',
    accepted: 'Accepté',
    rejected: 'Rejeté',
    needs_more_evidence: 'Preuves à compléter',
  },
  prerequisite_status: {
    not_checked: 'Non vérifié',
    scan: 'Scan',
    seal: 'Seal',
    other_certification: 'Autre certification',
    missing: 'Manquant',
  },
  publication_status: {
    draft: 'Brouillon',
    ready_for_guide: 'Prêt pour guide',
    published: 'Publié',
    archived: 'Archivé',
  },
  evidence_strength: {
    weak: 'Faible',
    mixed: 'Moyen',
    strong: 'Fort',
  },
};

function getStatusItems(fiche: Pick<ProcessGteOutputType, StatusKey>): StatusItem[] {
  return [
    {
      key: 'record_status',
      label: 'Structuration',
      value: valueLabels.record_status[fiche.record_status] ?? fiche.record_status,
      tone: 'slate',
    },
    {
      key: 'review_status',
      label: 'Revue',
      value: valueLabels.review_status[fiche.review_status] ?? fiche.review_status,
      tone: 'blue',
    },
    {
      key: 'prerequisite_status',
      label: 'Prérequis',
      value: valueLabels.prerequisite_status[fiche.prerequisite_status] ?? fiche.prerequisite_status,
      tone: 'amber',
    },
    {
      key: 'publication_status',
      label: 'Publication',
      value: valueLabels.publication_status[fiche.publication_status] ?? fiche.publication_status,
      tone: 'emerald',
    },
    {
      key: 'evidence_strength',
      label: 'Preuve',
      value: valueLabels.evidence_strength[fiche.evidence_strength] ?? fiche.evidence_strength,
      tone: 'violet',
    },
  ];
}

function StatusBadge({ label, value, tone }: { label: string; value: string; tone: StatusTone }) {
  return (
    <Badge variant="outline" className={`gap-1.5 border px-2.5 py-1 text-xs font-medium ${toneClasses[tone]}`}>
      <span className={`text-[10px] uppercase tracking-wide ${labelClasses[tone]}`}>{label}</span>
      <span className="text-foreground">{value}</span>
    </Badge>
  );
}

export default function GteStatusSummary({
  fiche,
  title,
  description,
  className = '',
}: {
  fiche: Pick<ProcessGteOutputType, StatusKey>;
  title?: string;
  description?: ReactNode;
  className?: string;
}) {
  const items = getStatusItems(fiche);

  return (
    <div className={`rounded-md border border-border bg-muted/20 p-4 space-y-3 ${className}`.trim()}>
      {(title || description) && (
        <div className="space-y-1">
          {title && <h3 className="text-sm font-semibold text-foreground">{title}</h3>}
          {description && <div className="text-xs text-muted-foreground">{description}</div>}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {items.map(item => (
          <StatusBadge key={item.key} label={item.label} value={item.value} tone={item.tone} />
        ))}
      </div>
    </div>
  );
}