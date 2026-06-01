
"use client";

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import LoadingSpinner from './LoadingSpinner';
import { Scale, Trash2, Check, X, Shield, Gauge, Smile } from 'lucide-react';
import { useMetaMorph } from '@/context/MetaMorphContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const BenchmarkStep = () => {
  const {
    extractedFeatures,
    competitorReport,
    handleBenchmarkCompetitors,
    isBenchmarking,
  } = useMetaMorph();

  const [competitorInput, setCompetitorInput] = useState('');
  const [competitors, setCompetitors] = useState<string[]>([]);

  const handleAddCompetitor = () => {
    if (competitorInput.trim() && !competitors.includes(competitorInput.trim())) {
      setCompetitors([...competitors, competitorInput.trim()]);
      setCompetitorInput('');
    }
  };

  const handleRemoveCompetitor = (competitorToRemove: string) => {
    setCompetitors(competitors.filter(c => c !== competitorToRemove));
  };

  const handleRunAnalysis = () => {
    if (competitors.length > 0) {
      handleBenchmarkCompetitors(competitors);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Features for Comparison:</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {extractedFeatures.map((feature, index) => (
            <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
              {feature}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="competitorInput" className="text-lg font-medium">
          Enter Competitor Names
        </Label>
        <div className="flex gap-2">
          <Input
            id="competitorInput"
            placeholder="e.g., Competitor Inc."
            value={competitorInput}
            onChange={(e) => setCompetitorInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCompetitor()}
          />
          <Button onClick={handleAddCompetitor}>Add</Button>
        </div>
      </div>
      
      {competitors.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {competitors.map((c, index) => (
            <Badge key={index} variant="outline" className="text-base px-3 py-1 flex items-center gap-2">
              {c}
              <button onClick={() => handleRemoveCompetitor(c)} className="rounded-full hover:bg-muted/50">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <Button
        onClick={handleRunAnalysis}
        disabled={isBenchmarking || competitors.length === 0}
        size="lg"
        className="w-full md:w-auto"
      >
        {isBenchmarking ? (
          <LoadingSpinner size="sm" />
        ) : (
          <Scale className="mr-2 h-5 w-5" />
        )}
        Run Competitive Analysis
      </Button>

      {isBenchmarking && (
         <div className="flex flex-col items-center justify-center h-64 bg-muted/50 rounded-lg">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Analyzing competitors...</p>
        </div>
      )}

      {competitorReport.length > 0 && (
        <div className="mt-6 space-y-4">
           <h3 className="text-xl font-headline font-semibold">Competitive Analysis Report:</h3>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
              {competitorReport.map((report, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger className="text-xl font-headline text-primary">{report.competitorName}</AccordionTrigger>
                  <AccordionContent>
                      <Card className="bg-card shadow-none border-none">
                          <CardHeader>
                              <CardDescription>{report.analysis}</CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                              <div className="space-y-2">
                                <h4 className="font-semibold flex items-center gap-2"><Gauge className="h-5 w-5 text-primary/80"/> Technical Performance</h4>
                                <p className="text-sm text-muted-foreground pl-7">{report.technicalPerformance}</p>
                              </div>
                               <div className="space-y-2">
                                <h4 className="font-semibold flex items-center gap-2"><Smile className="h-5 w-5 text-primary/80"/> UX Score / Analysis</h4>
                                <p className="text-sm text-muted-foreground pl-7">{report.uxScore}</p>
                              </div>
                               <div className="space-y-2">
                                <h4 className="font-semibold flex items-center gap-2"><Shield className="h-5 w-5 text-primary/80"/> Security</h4>
                                <p className="text-sm text-muted-foreground pl-7">{report.security}</p>
                              </div>
                              <Table>
                                  <TableHeader>
                                      <TableRow>
                                          <TableHead>Feature</TableHead>
                                          <TableHead className="text-center">Your App</TableHead>
                                          <TableHead className="text-center">{report.competitorName}</TableHead>
                                      </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                      {report.featureComparison.map((comp, i) => (
                                          <TableRow key={i}>
                                              <TableCell>{comp.feature}</TableCell>
                                              <TableCell className="text-center">
                                                  {comp.yourApp ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-destructive mx-auto" />}
                                              </TableCell>
                                              <TableCell className="text-center">
                                                  {comp.competitor ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-destructive mx-auto" />}
                                              </TableCell>
                                          </TableRow>
                                      ))}
                                  </TableBody>
                              </Table>
                          </CardContent>
                      </Card>
                  </AccordionContent>
                </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </div>
  );
};

export default BenchmarkStep;
