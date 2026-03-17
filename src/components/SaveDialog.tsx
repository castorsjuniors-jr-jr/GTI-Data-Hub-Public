import { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { saveGte, ProcessGteOutputType } from 'zite-endpoints-sdk';
import { toast } from 'sonner';
import { Loader2, Save, FileCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Props {
  fiche: ProcessGteOutputType;
  rawInput: string;
  onClose: () => void;
}

function buildShortDescription(guideCardDraft: string) {
  const compact = guideCardDraft
    .split('\n')
    .map(line => line.replace(/^#+\s*/, '').trim())
    .filter(line => line)
    .map(line => line.replace(/^\*\*([^*]+)\*\*\s*:\s*/, '').trim())
    .filter(line => line && !/^statut\s*:/i.test(line));

  const firstSentence = compact.find(line => line.length > 20 && !/^type$/i.test(line)) ?? compact[1] ?? compact[0] ?? '';
  return firstSentence ? firstSentence.slice(0, 220) : undefined;
}

export default function SaveDialog({ fiche, rawInput, onClose }: Props) {
  const [rawCommentGti, setRawCommentGti] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveGte({
        gteTitle: fiche.gte_title,
        gteShortDescription: buildShortDescription(fiche.guide_card_draft),
        internalStructuredSummary: fiche.internal_structured_summary,
        guideCardDraft: fiche.guide_card_draft,
        experienceTypeCode: fiche.experience_type_code,
        primaryTheme: fiche.primary_theme,
        subFamily: fiche.sub_family,
        standardExperienceType: fiche.standard_experience_type,
        classificationConfidence: fiche.classification_confidence,
        organizationName: fiche.organization_name,
        destinationName: fiche.destination_name,
        locationMode: fiche.location_mode,
        countryCode: fiche.country_code,
        regionName: fiche.region_name,
        latitude: fiche.latitude != null ? String(fiche.latitude) : undefined,
        longitude: fiche.longitude != null ? String(fiche.longitude) : undefined,
        durationMinMinutes: fiche.duration_min_minutes,
        durationMaxMinutes: fiche.duration_max_minutes,
        guidanceMode: fiche.guidance_mode,
        bookingMode: fiche.booking_mode,
        bookingUrl: fiche.booking_url,
        languagesAvailable: fiche.languages_available.join(', '),
        seasonality: fiche.seasonality,
        accessibilityNotes: fiche.accessibility_notes,
        sustainabilitySummary: fiche.sustainability_summary,
        objectType: fiche.object_type,
        objectsRequired: fiche.objects_required.join(', '),
        standardizationPotential: fiche.standardization_potential,
        recordStatus: fiche.record_status,
        reviewStatus: fiche.review_status,
        prerequisiteStatus: fiche.prerequisite_status,
        publicationStatus: fiche.publication_status,
        evidenceStrength: fiche.evidence_strength,
        evidenceObject: JSON.stringify(fiche.evidence),
        reviewNote: fiche.review_note,
        validationRationale: fiche.validation_rationale,
        rawOfferSummary: rawInput,
        rawCommentGti: rawCommentGti || undefined,
      });
      toast.success('Fiche GTE enregistrée dans Google Sheets.');
      onClose();
    } catch {
      toast.error("Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-primary" />
            Enregistrer dans Feuille 1
          </DialogTitle>
          <DialogDescription>
            Tous les champs structurés seront écrits dans la feuille source Google Sheets.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="rounded-md border border-border bg-muted/30 p-3 space-y-1.5">
            <p className="text-sm font-semibold text-foreground">{fiche.gte_title}</p>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline" className="text-xs font-mono">{fiche.experience_type_code}</Badge>
              <Badge variant="outline" className="text-xs">{fiche.object_type}</Badge>
              <Badge variant="outline" className="text-xs">{fiche.destination_name}</Badge>
              <Badge variant="outline" className="text-xs">Pot. : {fiche.standardization_potential}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {fiche.fields_missing.length} champ(s) manquant(s) · {fiche.fields_ambiguous.length} ambigu(s)
            </p>
          </div>

          <div>
            <Label className="text-xs mb-1.5 block">Commentaire GTI interne (optionnel)</Label>
            <Textarea
              value={rawCommentGti}
              onChange={e => setRawCommentGti(e.target.value)}
              placeholder="Observations de l'équipe GTI sur cette entrée…"
              className="text-sm h-24"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>Annuler</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving
              ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Enregistrement…</>
              : <><Save className="w-4 h-4 mr-2" />Enregistrer dans Sheets</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
