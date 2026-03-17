import { useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, Database, Globe } from 'lucide-react';
import ProcessTab from '@/components/ProcessTab';
import DatabaseTab from '@/components/DatabaseTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('process');

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Toaster />

      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Globe className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">GTI Data Hub</h1>
              <p className="text-xs text-muted-foreground">Good Travel Experiences — Structuration GTE</p>
            </div>
          </div>
          <div className="ml-auto">
            <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full font-mono">
              Prototype v0.2 · Corse
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="container mx-auto px-4 py-6 flex-1">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="process" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Traitement GTE
            </TabsTrigger>
            <TabsTrigger value="database" className="gap-2">
              <Database className="w-4 h-4" />
              Base de données
            </TabsTrigger>
          </TabsList>

          <TabsContent value="process">
            <ProcessTab />
          </TabsContent>

          <TabsContent value="database">
            <DatabaseTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
