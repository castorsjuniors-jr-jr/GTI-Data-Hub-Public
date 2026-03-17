import type { ElementType, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { getGteEntries, GetGteEntriesOutputType } from 'zite-endpoints-sdk';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Markdown } from '@/components/markdown';
import {
  MapPin, Clock, Globe, Tag, Leaf, Building2, ChevronDown,
  ChevronRight, AlertTriangle, ExternalLink, Phone, Mail, FileText,
} from 'lucide-react';

type Entry = GetGteEntriesOutputType['entries'][0];

type StatusTone = 'slate' | 'blue' | 'amber' | 'emerald' | 'violet' | 'red';

const statusToneClasses: Record<StatusTone, string> = {
  slate: 'border-slate-500/30 bg-slate-500/10 text-slate-200',
  blue: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  violet: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  red: 'border-red-500/30 bg-red-500/10 text-red-300',
};

const statusLabelClasses: Record<StatusTone, string> = {
  slate: 'text-slate-300',
  blue: 'text-blue-300',
  amber: 'text-amber-300',
  emerald: 'text-emerald-300',
  violet: 'text-violet-300',
  red: 'text-red-300',
};

const recordStatusMeta: Record<string, { label: string; tone: StatusTone }> = {
  raw: { label: 'Raw', tone: 'slate' },
  normalized: { label: 'Normalized', tone: 'blue' },
  reviewed: { label: 'Reviewed', tone: 'amber' },
  validated: { label: 'Validated', tone: 'emerald' },
  published: { label: 'Published', tone: 'violet' },
};

const reviewStatusMeta: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: 'Pending', tone: 'slate' },
  in_review: { label: 'In review', tone: 'blue' },
  accepted: { label: 'Accepted', tone: 'emerald' },
  rejected: { label: 'Rejected', tone: 'red' },
  needs_more_evidence: { label: 'Needs more evidence', tone: 'amber' },
};

const publicationStatusMeta: Record<string, { label: string; tone: StatusTone }> = {
  draft: { label: 'Draft', tone: 'slate' },
  ready_for_guide: { label: 'Ready for guide', tone: 'blue' },
  published: { label: 'Published', tone: 'emerald' },
  archived: { label: 'Archived', tone: 'violet' },
};

const prerequisiteStatusMeta: Record<string, { label: string; tone: StatusTone }> = {
  not_checked: { label: 'Not checked', tone: 'slate' },
  scan: { label: 'Scan', tone: 'blue' },
  seal: { label: 'Seal', tone: 'emerald' },
  other_certification: { label: 'Other certification', tone: 'violet' },
  missing: { label: 'Missing', tone: 'red' },
};

const evidenceStrengthMeta: Record<string, { label: string; tone: StatusTone }> = {
  weak: { label: 'Weak', tone: 'red' },
  mixed: { label: 'Mixed', tone: 'amber' },
  strong: { label: 'Strong', tone: 'emerald' },
};

const evidenceItemStatusMeta = {
  provided: {
    label: 'Présent',
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  unclear: {
    label: 'À confirmer',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  missing: {
    label: 'Manquant',
    className: 'border-red-500/30 bg-red-500/10 text-red-300',
  },
} satisfies Record<NonNullable<Entry['evidence']>['items'][number]['status'], { label: string; className: string }>;

const evidenceReadinessMeta = {
  insufficient: {
    label: 'Insuffisant',
    className: 'border-red-500/30 bg-red-500/10 text-red-300',
  },
  partial: {
    label: 'Partiel',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  ready_for_review: {
    label: 'Prêt pour revue',
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
} satisfies Record<NonNullable<Entry['evidence']>['readiness'], { label: string; className: string }>;

const confidenceBadge = (v?: string) =>
  v === 'élevé' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
  v === 'moyen' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' :
  v === 'faible' ? 'bg-red-500/15 text-red-400 border-red-500/30' :
  'bg-muted text-muted-foreground';

const potentialBadge = (v?: string) =>
  v === 'fort' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
  v === 'moyen' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' :
  'bg-red-500/15 text-red-400 border-red-500/30';

function isEmptyValue(value?: string | number | null) {
  return value == null || String(value).trim() === '' || value === 'non renseigné';
}

function formatValue(value?: string | number | null) {
  return isEmptyValue(value) ? 'non renseigné' : String(value);
}

function FieldRow({ label, value }: { label: string; value?: string | number | null }) {
  const empty = isEmptyValue(value);
  return (
    <div className="flex gap-2 items-start">
      <span className="text-xs text-muted-foreground w-40 shrink-0 pt-0.5">{label}</span>
      <span className={`text-xs flex-1 ${empty ? 'text-muted-foreground italic' : 'text-foreground'}`}>
        {formatValue(value)}
      </span>
    </div>
  );
}

function StatusBadge({
  label,
  value,
  meta,
}: {
  label: string;
  value?: string;
  meta: Record<string, { label: string; tone: StatusTone }>;
}) {
  if (!value || !meta[value]) {
    return (
      <Badge variant="outline" className="gap-1.5 border px-2 py-1 text-xs font-medium border-border bg-muted/30 text-muted-foreground">
        <span className="text-[10px] uppercase tracking-wide">{label}</span>
        <span>n/r</span>
      </Badge>
    );
  }

  const { label: displayValue, tone } = meta[value];

  return (
    <Badge variant="outline" className={`gap-1.5 border px-2 py-1 text-xs font-medium ${statusToneClasses[tone]}`}>
      <span className={`text-[10px] uppercase tracking-wide ${statusLabelClasses[tone]}`}>{label}</span>
      <span className="text-foreground">{displayValue}</span>
    </Badge>
  );
}

function SummaryMetric({ label, value }: { label: string; value: number }) {
  return (
    <span>
      <span className="font-semibold text-foreground">{value}</span> {label}
    </span>
  );
}

function ReviewText({ label, value }: { label: string; value?: string }) {
  const empty = isEmptyValue(value);
  return (
    <div className="rounded-md border border-border bg-muted/20 p-3 space-y-1">
      <span className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium block">{label}</span>
      <p className={`text-xs leading-6 ${empty ? 'text-muted-foreground italic' : 'text-foreground'}`}>
        {formatValue(value)}
      </p>
    </div>
  );
}

function MarkdownBlock({ label, value }: { label: string; value?: string }) {
  const empty = isEmptyValue(value);

  return (
    <div className="rounded-md border border-border bg-muted/20 p-3 space-y-2">
      <span className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium block">{label}</span>
      {empty ? (
        <p className="text-xs text-muted-foreground italic">non renseigné</p>
      ) : (
        <Markdown className="text-xs leading-6 text-foreground">{value ?? ''}</Markdown>
      )}
    </div>
  );
}

function EvidencePanel({ evidence }: { evidence?: Entry['evidence'] }) {
  if (!evidence) {
    return <ReviewText label="Objet Evidence" value="non renseigné" />;
  }

  const readinessMeta = evidenceReadinessMeta[evidence.readiness];

  return (
    <div className="rounded-md border border-border bg-muted/20 p-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">Objet Evidence</span>
        <Badge variant="outline" className={`text-xs border ${readinessMeta.className}`}>
          {readinessMeta.label}
        </Badge>
      </div>
      <p className="text-xs leading-6 text-foreground">{evidence.summary}</p>
      <div className="space-y-2">
        {evidence.items.map((item) => {
          const statusMeta = evidenceItemStatusMeta[item.status];

          return (
            <div key={item.label} className="flex items-start justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground">{item.label}</p>
                <p className="text-xs leading-5 text-muted-foreground">{item.note}</p>
              </div>
              <Badge variant="outline" className={`shrink-0 border text-xs ${statusMeta.className}`}>
                {statusMeta.label}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SectionBlock({ title, icon: Icon, children }: { title: string; icon: ElementType; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <Icon className="w-3.5 h-3.5 text-primary" />
        <span className="text-xs font-semibold text-foreground uppercase tracking-wide">{title}</span>
      </div>
      <div className="space-y-1.5 pl-5">{children}</div>
    </div>
  );
}

function EntryCard({ entry }: { entry: Entry }) {
  const [expanded, setExpanded] = useState(false);
  const hasTitle = !!entry.gteTitle;

  return (
    <div className="border border-border rounded-lg bg-card overflow-hidden">
      {/* Header row */}
      <button
        className="w-full text-left p-4 flex items-start gap-3 hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="w-7 h-7 rounded bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-xs font-bold text-primary">#{entry.id}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            {entry.experienceTypeCode && (
              <Badge className="text-xs font-mono bg-primary/15 text-primary border-primary/30 border">
                {entry.experienceTypeCode}
              </Badge>
            )}
            {entry.objectType && <Badge variant="outline" className="text-xs">{entry.objectType}</Badge>}
            {entry.classificationConfidence && (
              <Badge variant="outline" className={`text-xs border ${confidenceBadge(entry.classificationConfidence)}`}>
                {entry.classificationConfidence}
              </Badge>
            )}
            {entry.standardizationPotential && (
              <Badge variant="outline" className={`text-xs border ${potentialBadge(entry.standardizationPotential)}`}>
                Pot. {entry.standardizationPotential}
              </Badge>
            )}
          </div>
          <p className="text-sm font-semibold text-foreground leading-snug">
            {hasTitle ? entry.gteTitle : <span className="italic text-muted-foreground">Sans titre</span>}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted-foreground">
            {entry.organizationName && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{entry.organizationName}</span>}
            {entry.destinationName && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{entry.destinationName}</span>}
            {entry.primaryTheme && <span className="flex items-center gap-1"><Tag className="w-3 h-3" />{entry.primaryTheme}</span>}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <StatusBadge label="Record" value={entry.recordStatus} meta={recordStatusMeta} />
            <StatusBadge label="Review" value={entry.reviewStatus} meta={reviewStatusMeta} />
            <StatusBadge label="Publication" value={entry.publicationStatus} meta={publicationStatusMeta} />
            <StatusBadge label="Evidence" value={entry.evidenceStrength} meta={evidenceStrengthMeta} />
          </div>
        </div>
        {expanded
          ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
          : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />}
      </button>

      {expanded && (
        <div className="border-t border-border bg-muted/10 p-4 space-y-5">

          {/* Short description */}
          {entry.gteShortDescription && (
            <p className="text-sm text-foreground leading-relaxed italic border-l-2 border-primary/40 pl-3">
              {entry.gteShortDescription}
            </p>
          )}

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Classification */}
            <SectionBlock title="Classification" icon={Tag}>
              <FieldRow label="Thème principal" value={entry.primaryTheme} />
              <FieldRow label="Sous-famille" value={entry.subFamily} />
              <FieldRow label="Type standard" value={entry.standardExperienceType} />
              <FieldRow label="Type d'objet" value={entry.objectType} />
              <FieldRow label="Objets requis" value={entry.objectsRequired} />
            </SectionBlock>

            {/* Geography */}
            <SectionBlock title="Géographie" icon={MapPin}>
              <FieldRow label="Destination" value={entry.destinationName} />
              <FieldRow label="Région" value={entry.regionName} />
              <FieldRow label="Pays" value={entry.countryCode} />
              <FieldRow label="Mode localisation" value={entry.locationMode} />
              <FieldRow label="Latitude" value={entry.latitude} />
              <FieldRow label="Longitude" value={entry.longitude} />
            </SectionBlock>

            {/* Logistics */}
            <SectionBlock title="Logistique" icon={Clock}>
              <FieldRow label="Durée min (min)" value={entry.durationMinMinutes} />
              <FieldRow label="Durée max (min)" value={entry.durationMaxMinutes} />
              <FieldRow label="Accompagnement" value={entry.guidanceMode} />
              <FieldRow label="Réservation" value={entry.bookingMode} />
              <FieldRow label="Langues" value={entry.languagesAvailable} />
              <FieldRow label="Saisonnalité" value={entry.seasonality} />
            </SectionBlock>

            {/* Sustainability */}
            <SectionBlock title="Durabilité & Accès" icon={Leaf}>
              <FieldRow label="Accessibilité" value={entry.accessibilityNotes} />
              <FieldRow label="Durabilité" value={entry.sustainabilitySummary} />
              <FieldRow label="Labels / marques" value={entry.rawLabelsOrBrands} />
            </SectionBlock>
          </div>

          <Separator />

          <SectionBlock title="Revue, validation et publication" icon={AlertTriangle}>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge label="Prerequisite" value={entry.prerequisiteStatus} meta={prerequisiteStatusMeta} />
                <StatusBadge label="Review" value={entry.reviewStatus} meta={reviewStatusMeta} />
                <StatusBadge label="Publication" value={entry.publicationStatus} meta={publicationStatusMeta} />
                <StatusBadge label="Evidence" value={entry.evidenceStrength} meta={evidenceStrengthMeta} />
              </div>
              <ReviewText label="Note de revue" value={entry.reviewNote} />
              <ReviewText label="Justification de validation" value={entry.validationRationale} />
              <EvidencePanel evidence={entry.evidence} />
            </div>
          </SectionBlock>

          <Separator />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <SectionBlock title="Résumé interne Data Hub" icon={FileText}>
              <MarkdownBlock label="Lecture interne" value={entry.internalStructuredSummary} />
            </SectionBlock>

            <SectionBlock title="Brouillon carte guide" icon={FileText}>
              <MarkdownBlock label="Brouillon guide" value={entry.guideCardDraft} />
            </SectionBlock>
          </div>

          {/* Raw contact / source */}
          {(entry.rawContactName || entry.rawPhone || entry.rawEmail || entry.sourceUrl || entry.bookingUrl) && (
            <>
              <Separator />
              <SectionBlock title="Contacts & Sources" icon={Globe}>
                <FieldRow label="Contact" value={entry.rawContactName} />
                <FieldRow label="Téléphone" value={entry.rawPhone} />
                <FieldRow label="Email" value={entry.rawEmail} />
                {entry.sourceUrl && (
                  <div className="flex gap-2 items-start">
                    <span className="text-xs text-muted-foreground w-40 shrink-0">Source URL</span>
                    <a href={entry.sourceUrl} target="_blank" rel="noreferrer"
                      className="text-xs text-primary hover:underline flex items-center gap-1 truncate">
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      {entry.sourceUrl}
                    </a>
                  </div>
                )}
                {entry.bookingUrl && (
                  <div className="flex gap-2 items-start">
                    <span className="text-xs text-muted-foreground w-40 shrink-0">Réservation URL</span>
                    <a href={entry.bookingUrl} target="_blank" rel="noreferrer"
                      className="text-xs text-primary hover:underline flex items-center gap-1 truncate">
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      {entry.bookingUrl}
                    </a>
                  </div>
                )}
              </SectionBlock>
            </>
          )}

          {/* Raw fields */}
          {(entry.rawOfferSummary || entry.rawCommentGti) && (
            <>
              <Separator />
              <SectionBlock title="Données brutes" icon={FileText}>
                {entry.rawOfferSummary && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Offre brute</p>
                    <p className="text-xs text-foreground bg-muted/30 rounded p-2 whitespace-pre-wrap font-mono">
                      {entry.rawOfferSummary.slice(0, 600)}{entry.rawOfferSummary.length > 600 ? '…' : ''}
                    </p>
                  </div>
                )}
                {entry.rawCommentGti && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Commentaire GTI interne
                    </p>
                    <p className="text-xs text-foreground">{entry.rawCommentGti}</p>
                  </div>
                )}
              </SectionBlock>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function DatabaseTab() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getGteEntries({}).then(data => setEntries(data.entries)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <FileText className="w-10 h-10 mb-3 opacity-30" />
        <p className="text-sm">Aucune entrée dans Feuille 1.</p>
        <p className="text-xs mt-1 opacity-70">Traitez et enregistrez des fiches GTE depuis l'onglet Traitement.</p>
      </div>
    );
  }

  const withTitle = entries.filter(e => e.gteTitle).length;
  const avgPotential = entries.filter(e => e.standardizationPotential).length;
  const reviewedCount = entries.filter(e => e.recordStatus === 'reviewed').length;
  const validatedCount = entries.filter(e => e.recordStatus === 'validated').length;
  const publishedCount = entries.filter(e => e.publicationStatus === 'published').length;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground border border-border rounded-md bg-muted/20 px-4 py-2.5">
        <SummaryMetric label="entrées dans Feuille 1" value={entries.length} />
        <SummaryMetric label="avec titre GTE" value={withTitle} />
        <SummaryMetric label="avec potentiel renseigné" value={avgPotential} />
        <SummaryMetric label="reviewed" value={reviewedCount} />
        <SummaryMetric label="validated" value={validatedCount} />
        <SummaryMetric label="published" value={publishedCount} />
      </div>

      <ScrollArea className="h-[calc(100vh-240px)]">
        <div className="space-y-3 pr-2">
          {entries.map(entry => <EntryCard key={entry.id} entry={entry} />)}
        </div>
      </ScrollArea>
    </div>
  );
}
