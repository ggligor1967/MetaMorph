"use client";

import LoadingSpinner from './LoadingSpinner';
import { useMetaMorph } from '@/context/MetaMorphContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GitBranch, UserRound, Blocks, Clapperboard, FileJson, BookCopy, Pilcrow } from 'lucide-react';

const SectionCard = ({ title, icon: Icon, children }: { title: string, icon: React.ElementType, children: React.ReactNode }) => (
  <Card className="bg-card shadow-md hover:shadow-lg transition-shadow">
    <CardHeader>
      <CardTitle className="font-headline text-xl flex items-center gap-3 text-primary">
        <Icon className="h-6 w-6" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-2 text-sm text-muted-foreground">
      {children}
    </CardContent>
  </Card>
);

const DocumentationPlanStep = () => {
  const { isGeneratingDocPlan, docPlan } = useMetaMorph();

  return (
    <div className="space-y-6">
      <p className="text-base">
        Based on your app's features and user stories, we've generated a conceptual plan for creating dynamic and useful documentation.
      </p>

      {isGeneratingDocPlan ? (
        <div className="flex flex-col items-center justify-center h-64 bg-muted/50 rounded-lg">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Generating documentation plan...</p>
        </div>
      ) : docPlan ? (
        <div className="space-y-6">
           <SectionCard title="Overview" icon={BookCopy}>
                <p>{docPlan.overview}</p>
            </SectionCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SectionCard title="Architecture Diagrams" icon={GitBranch}>
                <ul className="list-disc list-inside space-y-1">
                    {docPlan.architectureDiagrams.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </SectionCard>
            <SectionCard title="User Flows to Document" icon={UserRound}>
                 <ul className="list-disc list-inside space-y-1">
                    {docPlan.userFlowsToDocument.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </SectionCard>
             <SectionCard title="API Endpoint Documentation" icon={Blocks}>
                 <ul className="list-disc list-inside space-y-1">
                    {docPlan.apiEndpoints.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </SectionCard>
            <SectionCard title="Video Tutorial Ideas" icon={Clapperboard}>
                <ul className="list-disc list-inside space-y-1">
                    {docPlan.tutorialIdeas.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </SectionCard>
             <SectionCard title="Export Format Recommendations" icon={FileJson}>
                <div className="space-y-3">
                    {docPlan.exportFormats.map((item, index) => (
                        <div key={index}>
                            <h4 className="font-semibold text-foreground flex items-center gap-2"><Pilcrow className="h-4 w-4"/> {item.title}</h4>
                            <p className="pl-6">{item.content}</p>
                        </div>
                    ))}
                </div>
            </SectionCard>
          </div>
        </div>
      ) : (
          <div className="text-center text-muted-foreground p-8 bg-muted/50 rounded-lg">
              <p>Your documentation plan will appear here once generated.</p>
          </div>
      )}
    </div>
  );
};

export default DocumentationPlanStep;
