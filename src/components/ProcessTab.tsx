import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { processGte, ProcessGteOutputType } from 'zite-endpoints-sdk';
import { toast } from 'sonner';
import { Loader2, Sparkles, Save, RotateCcw } from 'lucide-react';
import SaveDialog from './SaveDialog';
import GteFicheView from './GteFicheView';
import GteStatusSummary from './GteStatusSummary';
import GteQualityChecks from './GteQualityChecks';

export default function ProcessTab() {
  const [formInput, setFormInput] = useState('');
  const [result, setResult] = useState<ProcessGteOutputType | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSave, setShowSave] = useState(false);

  const handleProcess = async () => {
    if (!formInput.trim()) {
      toast.error('Veuillez saisir les réponses du formulaire.');
      return;
    }
    setResult(null);
    setIsProcessing(true);
    try {
      const data = await processGte({ formSubmission: formInput });
      setResult(data);
    } catch {
      toast.error('Erreur lors du traitement. Veuillez réessayer.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFormInput('');
    setResult(null);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Input Panel */}
      <div className="lg:w-[380px] shrink-0 flex flex-col gap-4">
        <div>
          <Label className="text-sm font-semibold text-foreground mb-1.5 block">
            Données d'entrée brutes
          </Label>
          <p className="text-xs text-muted-foreground mb-3">
            Collez les réponses brutes du formulaire GTE. Le workflow lira ces données, les normalisera et produira une fiche structurée.
          </p>
          <Textarea
            value={formInput}
            onChange={e => setFormInput(e.target.value)}
            placeholder={`Exemple :\n\nNom : Randonnée guidée en forêt de Vizzavona\nOrganisation : Guides de Corse\nDescription : Sortie de 6h avec guide agréé...\nDurée : 6 heures\nDestination : Haute-Corse\nContact : ...`}
            className="min-h-[420px] font-mono text-xs bg-muted/30 border-border resize-y"
            disabled={isProcessing}
          />
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleProcess}
            disabled={isProcessing || !formInput.trim()}
            className="flex-1"
          >
            {isProcessing
              ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Traitement…</>
              : <><Sparkles className="w-4 h-4 mr-2" />Structurer la GTE</>}
          </Button>
          <Button variant="outline" onClick={handleReset} disabled={isProcessing} size="icon">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        {result && (
          <div className="rounded-md border border-border bg-muted/20 p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground text-xs">Résumé du diagnostic</p>
            <p>Confiance : <span className="text-foreground">{result.classification_confidence}</span></p>
            <p>Standardisation : <span className="text-foreground">{result.standardization_potential}</span></p>
            <p>Champs manquants : <span className="text-destructive">{result.fields_missing.length}</span></p>
            <p>Champs ambigus : <span className="text-yellow-400">{result.fields_ambiguous.length}</span></p>
          </div>
        )}
      </div>

      <Separator orientation="vertical" className="hidden lg:block" />
      <Separator className="lg:hidden" />

      {/* Output Panel */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold text-foreground">Fiche de structuration GTE</Label>
          {result && !isProcessing && (
            <Button size="sm" variant="outline" onClick={() => setShowSave(true)}>
              <Save className="w-4 h-4 mr-2" />
              Enregistrer dans Feuille 1
            </Button>
          )}
        </div>

        {result && (
          <GteStatusSummary
            fiche={result}
            title="Résumé des statuts V0.2"
            description="Lecture rapide des statuts de structuration, revue, validation et publication."
          />
        )}

        {result && (
          <GteQualityChecks
            fiche={result}
            description="Contrôle visuel simple dérivé des champs déjà présents dans la fiche structurée."
          />
        )}

        <div className="flex-1 rounded-md border border-border bg-muted/10 overflow-hidden">
          {!result && !isProcessing && (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-2">
              <Sparkles className="w-8 h-8 opacity-30" />
              <p className="text-sm italic">La fiche de structuration GTE apparaîtra ici.</p>
            </div>
          )}
          {isProcessing && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
              <p className="text-sm">Analyse et structuration en cours…</p>
            </div>
          )}
          {result && (
            <ScrollArea className="h-[calc(100vh-200px)]">
              <div className="p-5">
                <GteFicheView fiche={result} />
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      {showSave && result && (
        <SaveDialog
          fiche={result}
          rawInput={formInput}
          onClose={() => setShowSave(false)}
        />
      )}
    </div>
  );
}
