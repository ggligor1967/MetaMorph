"use client";

import LoadingSpinner from './LoadingSpinner';
import { useMetaMorph } from '@/context/MetaMorphContext';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Gauge, MemoryStick, ChevronRight } from 'lucide-react';
import type { AnalyzePerformanceOutput } from '@/ai/flows/analyze-performance';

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

const renderSection = (section: AnalyzePerformanceOutput['loadingSpeed' | 'resourceConsumption' | 'uiLatency']) => (
    <>
      <p className="italic mb-3">{section.analysis}</p>
      <ul className="space-y-3">
        {section.recommendations.map((rec, index) => (
          <li key={index} className="flex items-start gap-3">
             <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-1" />
             <div>
                <h4 className="font-semibold text-foreground">{rec.recommendation}</h4>
                <p>{rec.justification}</p>
             </div>
          </li>
        ))}
      </ul>
    </>
);

const PerformanceAnalyzerStep = () => {
  const { isGeneratingPerformanceReport, performanceReport } = useMetaMorph();

  return (
    <div className="space-y-6">
      <p className="text-base">
        Based on your app's features and code, we've generated a conceptual performance analysis and optimization report.
      </p>

      {isGeneratingPerformanceReport ? (
        <div className="flex flex-col items-center justify-center h-96 bg-muted/50 rounded-lg">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Generating performance report...</p>
        </div>
      ) : performanceReport ? (
        <div className="space-y-6">
           <Card className="bg-primary/10 border-primary/20">
                <CardHeader>
                    <CardTitle className="font-headline">Executive Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-base text-foreground">{performanceReport.finalReportSummary}</p>
                </CardContent>
           </Card>
           <div className="grid grid-cols-1 gap-6">
            <SectionCard title="Loading Speed" icon={Zap}>
                {renderSection(performanceReport.loadingSpeed)}
            </SectionCard>
            <SectionCard title="Resource Consumption" icon={MemoryStick}>
                 {renderSection(performanceReport.resourceConsumption)}
            </SectionCard>
             <SectionCard title="UI Latency / Responsiveness" icon={Gauge}>
                 {renderSection(performanceReport.uiLatency)}
            </SectionCard>
          </div>
        </div>
      ) : (
          <div className="text-center text-muted-foreground p-8 bg-muted/50 rounded-lg">
              <p>Your performance report will appear here once generated.</p>
          </div>
      )}
    </div>
  );
};

export default PerformanceAnalyzerStep;
