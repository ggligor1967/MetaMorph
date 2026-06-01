
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Cpu, Database, Fingerprint, Route, Server } from "lucide-react";
import LoadingSpinner from './LoadingSpinner';
import { useMetaMorph } from '@/context/MetaMorphContext';

const iconMap: { [key: string]: React.ElementType } = {
  'Frontend Framework': Route,
  'Styling': Cpu,
  'Backend': Server,
  'Database': Database,
  'Authentication': Fingerprint,
  'default': Check
};

const TechSuggestorStep = () => {
  const { isGeneratingStack, suggestedStack } = useMetaMorph();

  return (
    <div className="space-y-6">
      <p className="text-base">
        Based on your app's features, we've generated a tailored technology stack recommendation.
      </p>

      {isGeneratingStack ? (
        <div className="flex flex-col items-center justify-center h-64 bg-muted/50 rounded-lg">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Generating tech stack suggestions...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {suggestedStack.map((tech, index) => {
            const Icon = iconMap[tech.category] || iconMap['default'];
            return (
              <Card key={index} className="bg-card shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="font-headline text-xl flex items-center gap-3 text-primary">
                    <Icon className="h-6 w-6" />
                    {tech.category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  <h4 className="font-semibold text-lg">{tech.name}</h4>
                  <p className="text-sm text-muted-foreground">{tech.reason}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TechSuggestorStep;
