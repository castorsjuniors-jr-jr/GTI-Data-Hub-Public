import type { ElementType, ReactNode } from 'react';
import { ProcessGteOutputType } from 'zite-endpoints-sdk';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Markdown } from '@/components/markdown';
import GteStatusSummary from './GteStatusSummary';
import GteQualityChecks from './GteQualityChecks';
import {
  MapPin, Clock, Globe, Tag, AlertTriangle, CheckCircle2,
  Leaf, BookOpen, Building2, Navigation, Layers, Info,
} from 'lucide-react';

type GteFiche = ProcessGteOutputType;

const confidenceColor = (v: string) =>
  v === 'élevé' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
  v === 'moyen' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
  'bg-red-500/20 text-red-400 border-red-500/30';

const potentialColor = (v: string) =>
  v === 'fort' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
  v === 'moyen' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
  'bg-red-500/20 text-red-400 border-red-500/30';

const evidenceStatusMeta = {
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
} satisfies Record<GteFiche['evidence']['items'][number]['status'], { label: string; className: string }>;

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
} satisfies Record<GteFiche['evidence']['readiness'], { label: string; className: string }>;

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  const empty = !value || value === 'non renseigné';
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{label}</span>
      <span className={`text-sm ${empty ? 'text-muted-foreground italic' : 'text-foreground'}`}>
        {value || 'non renseigné'}
      </span>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: ElementType; title: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="pl-6">{children}</div>
    </div>
  );
}

function TagList({ items, variant = 'secondary' }: { items: string[]; variant?: 'secondary' | 'outline' }) {
  if (!items || items.length === 0) return <span className="text-sm text-muted-foreground italic">non renseigné</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map(item => (
        <Badge key={item} variant={variant} className="text-xs font-normal">{item}</Badge>
      ))}
    </div>
  );
}

function AlertList({ items, color }: { items: string[]; color: 'red' | 'yellow' }) {
  if (!items || items.length === 0) return <span className="text-sm text-muted-foreground italic">Aucun</span>;
  const cls = color === 'red'
    ? 'text-destructive/80'
    : 'text-yellow-400';
  return (
    <ul className="space-y-1">
      {items.map(item => (
        <li key={item} className={`text-sm flex items-start gap-2 ${cls}`}>
          <span className="mt-1">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ReviewTextBlock({ label, value }: { label: string; value: string }) {
  const empty = !value || value === 'non renseigné';
  return (
    <div className="rounded-md border border-border bg-muted/20 p-3 space-y-1.5">
      <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block">{label}</span>
      <p className={`text-sm leading-6 ${empty ? 'text-muted-foreground italic' : 'text-foreground'}`}>
        {empty ? 'non renseigné' : value}
      </p>
    </div>
  );
}

function EvidenceBlock({ evidence }: { evidence: GteFiche['evidence'] }) {
  const readinessMeta = evidenceReadinessMeta[evidence.readiness];

  return (
    <div className="rounded-md border border-border bg-muted/20 p-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Objet Evidence</span>
        <Badge variant="outline" className={`text-xs border ${readinessMeta.className}`}>
          {readinessMeta.label}
        </Badge>
      </div>
      <p className="text-sm leading-6 text-foreground">{evidence.summary}</p>
      <div className="space-y-2">
        {evidence.items.map((item) => {
          const statusMeta = evidenceStatusMeta[item.status];

          return (
            <div key={item.label} className="flex items-start justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{item.label}</p>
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

export default function GteFicheView({ fiche }: { fiche: GteFiche }) {
  const durationText = fiche.duration_min_minutes != null && fiche.duration_max_minutes != null
    ? `${fiche.duration_min_minutes} – ${fiche.duration_max_minutes} min`
    : fiche.duration_min_minutes != null
    ? `${fiche.duration_min_minutes} min min.`
    : 'non renseigné';

  const coordText = fiche.latitude != null && fiche.longitude != null
    ? `${fiche.latitude}, ${fiche.longitude}`
    : 'non renseigné';

  return (
    <div className="space-y-6 text-sm">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="text-xs font-mono bg-primary/20 text-primary border-primary/30 border">
            {fiche.experience_type_code}
          </Badge>
          <Badge variant="outline" className="text-xs">{fiche.object_type}</Badge>
          <Badge variant="outline" className={`text-xs border ${confidenceColor(fiche.classification_confidence)}`}>
            Confiance : {fiche.classification_confidence}
          </Badge>
          <Badge variant="outline" className={`text-xs border ${potentialColor(fiche.standardization_potential)}`}>
            Standardisation : {fiche.standardization_potential}
          </Badge>
        </div>
        <h2 className="text-xl font-bold text-foreground leading-snug">{fiche.gte_title}</h2>
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{fiche.organization_name}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{fiche.destination_name}</span>
          <span className="flex items-center gap-1"><Globe className="w-3 h-3" />{fiche.country_code} · {fiche.region_name}</span>
        </div>
      </div>

      <Separator />

      <Section icon={Info} title="Revue, validation et publication">
        <GteStatusSummary
          fiche={fiche}
          description="État courant de la structuration, de la revue, des prérequis et de la publication." 
          className="bg-background/40"
        />
      </Section>

      <Separator />

      <Section icon={CheckCircle2} title="Contrôle qualité de la fiche">
        <GteQualityChecks
          fiche={fiche}
          title=""
          description="Lecture rapide des points immédiatement exploitables, à compléter ou à vérifier avant diffusion interne ou guide."
        />
      </Section>

      <Separator />

      {/* Classification */}
      <Section icon={Tag} title="Classification">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          <Field label="Thème principal" value={fiche.primary_theme} />
          <Field label="Sous-famille" value={fiche.sub_family} />
          <Field label="Type standard" value={fiche.standard_experience_type} />
          <Field label="Type d'objet" value={fiche.object_type} />
        </div>
      </Section>

      <Separator />

      {/* Geography & Logistics */}
      <Section icon={Navigation} title="Géographie & Logistique">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          <Field label="Mode de localisation" value={fiche.location_mode} />
          <Field label="Coordonnées" value={coordText} />
          <Field label="Durée" value={durationText} />
          <Field label="Mode d'accompagnement" value={fiche.guidance_mode} />
          <Field label="Mode de réservation" value={fiche.booking_mode} />
          <Field label="URL de réservation" value={fiche.booking_url} />
          <Field label="Saisonnalité" value={fiche.seasonality} />
          <div className="col-span-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1">Langues disponibles</span>
            <TagList items={fiche.languages_available} />
          </div>
        </div>
      </Section>

      <Separator />

      {/* Accessibility & Sustainability */}
      <Section icon={Leaf} title="Accessibilité & Durabilité">
        <div className="space-y-3">
          <Field label="Accessibilité" value={fiche.accessibility_notes} />
          <Field label="Synthèse durabilité" value={fiche.sustainability_summary} />
        </div>
      </Section>

      <Separator />

      {/* GTI Data Hub Reading */}
      <Section icon={Layers} title="Lecture GTI Data Hub">
        <div className="space-y-3">
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">Objets système requis</span>
            <TagList items={fiche.objects_required} />
          </div>
          <Field label="Commentaire interne" value={fiche.internal_comment} />
          <div className="rounded-md border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-1.5 mb-3">
              <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground italic">Résumé interne Data Hub</span>
            </div>
            <Markdown className="text-sm">{fiche.internal_structured_summary}</Markdown>
          </div>
        </div>
      </Section>

      <Separator />

      {/* Completeness Diagnostic */}
      <Section icon={AlertTriangle} title="Diagnostic de complétude">
        <div className="grid grid-cols-1 gap-4">
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">Lecture de revue</span>
            <div className="grid grid-cols-1 gap-3">
              <ReviewTextBlock label="Note de revue" value={fiche.review_note} />
              <ReviewTextBlock label="Justification de validation" value={fiche.validation_rationale} />
              <EvidenceBlock evidence={fiche.evidence} />
            </div>
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">
              <span className="text-destructive/80">Champs manquants</span>
            </span>
            <AlertList items={fiche.fields_missing} color="red" />
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">
              <span className="text-yellow-400">Champs ambigus ou à vérifier</span>
            </span>
            <AlertList items={fiche.fields_ambiguous} color="yellow" />
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">Données à collecter</span>
            <AlertList items={fiche.next_data_to_collect} color="yellow" />
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">Manques prioritaires avant validation</span>
            <AlertList items={fiche.priority_data_gaps} color="red" />
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium block mb-1.5">Preuves à demander</span>
            <AlertList items={fiche.evidence_needed} color="yellow" />
          </div>
        </div>
      </Section>

      <Separator />

      {/* Guide Draft */}
      <Section icon={BookOpen} title="Brouillon carte guide">
        <div className="rounded-md border border-border bg-muted/30 p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <CheckCircle2 className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground italic">Statut : brouillon guide prudent</span>
          </div>
          <Markdown className="text-sm">{fiche.guide_card_draft}</Markdown>
        </div>
      </Section>
    </div>
  );
}
