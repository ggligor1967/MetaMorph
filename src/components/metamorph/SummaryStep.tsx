
"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CheckCircle, Lightbulb, ListChecks, LayoutTemplate, Cpu, FileCode2, Copy, UserCheck, Scale, Check, X, Shield, Gauge, Smile, BookCopy, Share2, Rocket, Printer, Download, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { LucideIcon } from 'lucide-react';
import { useMetaMorph } from "@/context/MetaMorphContext";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Image from "next/image";


const SummarySection = ({ title, icon: Icon, children, className }: { title: string; icon: LucideIcon; children: React.ReactNode, className?: string }) => (
  <Card className={cn("overflow-hidden print-break-inside-avoid print-content", className)}>
    <CardHeader className="bg-muted/50">
      <CardTitle className="font-headline text-xl flex items-center gap-2 text-primary">
        <Icon className="h-5 w-5" /> {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="pt-4 text-sm">
      {children}
    </CardContent>
  </Card>
);

const SummaryStep = () => {
  const { toast } = useToast();
  const { 
    appDescription,
    generatedPrompt,
    extractedFeatures,
    userStories,
    competitorReport,
    architectureDiagramUrl,
    suggestedStack,
    docPlan,
    performanceReport,
    exampleComponentName, 
    exampleComponentCode 
  } = useMetaMorph();

  const getBlueprintData = () => {
    return {
        appDescription,
        generatedPrompt,
        extractedFeatures,
        userStories,
        competitorReport,
        architectureDiagramUrl,
        suggestedStack,
        docPlan,
        performanceReport,
        codeExample: {
            name: exampleComponentName,
            code: exampleComponentCode,
        },
    };
  };

  const handleExportAsJson = () => {
    const data = getBlueprintData();
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "metamorph-blueprint.json";
    link.click();
    toast({ title: "Exported as JSON", description: "Your blueprint has been downloaded." });
  };

  const handleExportAsMarkdown = () => {
     const data = getBlueprintData();
     let md = `# MetaMorph Application Blueprint\n\n`;
     md += `## 1. Initial App Idea\n${data.appDescription}\n\n`;
     md += `## 2. Generated AI Prompt\n\`\`\`\n${data.generatedPrompt}\n\`\`\`\n\n`;
     md += `## 3. Key Features\n${data.extractedFeatures.map(f => `- ${f}`).join('\n')}\n\n`;
     md += `## 4. User Stories\n${data.userStories.map(s => `- As a ${s.role}, I want to ${s.goal}, so that ${s.reason}.`).join('\n')}\n\n`;
     
     if (data.competitorReport.length > 0) {
        md += `## 5. Competitive Benchmark\n`;
        data.competitorReport.forEach(c => {
            md += `### ${c.competitorName}\n- **Analysis:** ${c.analysis}\n- **Performance:** ${c.technicalPerformance}\n- **UX:** ${c.uxScore}\n- **Security:** ${c.security}\n\n`;
        });
     }

     md += `## 6. Suggested Tech Stack\n${data.suggestedStack.map(t => `- **${t.category}**: ${t.name} - ${t.reason}`).join('\n')}\n\n`;
     md += `## 7. Code Example: ${data.codeExample.name}\n\`\`\`tsx\n${data.codeExample.code}\n\`\`\`\n\n`;

     if (data.docPlan) {
        md += `## 8. Documentation Plan\n- **Overview**: ${data.docPlan.overview}\n`;
     }
      if (data.performanceReport) {
        md += `## 9. Performance Audit\n- **Summary**: ${data.performanceReport.finalReportSummary}\n`;
     }

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'metamorph-blueprint.md';
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported as Markdown", description: "Your blueprint has been downloaded." });
  }

  const handleCopyPrompt = async () => {
    if (!generatedPrompt) {
      toast({ title: "No Prompt to Copy", description: "No prompt has been generated.", variant: "destructive" });
      return;
    }
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      toast({ title: "Copied!", description: "The generated AI prompt has been copied to your clipboard." });
    } catch (err) {
      console.error("Failed to copy prompt: ", err);
      toast({ title: "Copy Error", description: "Could not copy the prompt.", variant: "destructive" });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="text-center print-break-inside-avoid">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-3xl font-headline font-bold">Blueprint Complete!</h2>
        <p className="text-muted-foreground mt-2 text-lg">
          Here's a summary of your generated application blueprint.
        </p>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button className="mt-4 no-print">
                    <Download className="mr-2 h-4 w-4" /> Export Blueprint <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center">
                <DropdownMenuItem onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4" /> Save as PDF (Print)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportAsJson}>
                    <FileCode2 className="mr-2 h-4 w-4" /> Export to JSON
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportAsMarkdown}>
                    <FileText className="mr-2 h-4 w-4" /> Export to Markdown
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <SummarySection title="Initial App Idea" icon={Lightbulb}>
          <p className="whitespace-pre-wrap">{appDescription || "No description provided."}</p>
        </SummarySection>

        <SummarySection title="Generated AI Prompt" icon={Lightbulb}>
          <p className="whitespace-pre-wrap max-h-60 overflow-y-auto">{generatedPrompt || "No prompt generated."}</p>
          {generatedPrompt && (
            <Button variant="outline" size="sm" onClick={handleCopyPrompt} className="mt-2 no-print">
              <Copy className="mr-2 h-4 w-4" /> Copy Prompt
            </Button>
          )}
        </SummarySection>

        <SummarySection title="Extracted Key Features" icon={ListChecks}>
          {extractedFeatures.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {extractedFeatures.map((feature, index) => (
                <Badge key={index} variant="secondary" className="text-sm px-3 py-1">{feature}</Badge>
              ))}
            </div>
          ) : (
            <p>No features were extracted.</p>
          )}
        </SummarySection>

        <SummarySection title="Generated User Stories" icon={UserCheck}>
            {userStories.length > 0 ? (
                <ul className="space-y-2 max-h-60 overflow-y-auto">
                    {userStories.map((story, index) => (
                        <li key={index} className="text-xs border-l-2 pl-2 border-primary/50">
                            <strong>As a {story.role}</strong>, I want to <strong>{story.goal}</strong>, so that <strong>{story.reason}</strong>.
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No user stories were generated.</p>
            )}
        </SummarySection>
        
        {competitorReport.length > 0 && (
          <SummarySection title="Competitive Benchmark" icon={Scale} className="md:col-span-2">
            <Accordion type="single" collapsible className="w-full">
              {competitorReport.map((report, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger>{report.competitorName}</AccordionTrigger>
                  <AccordionContent>
                    <p className="mb-4 text-muted-foreground">{report.analysis}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-start gap-2">
                        <Gauge className="h-5 w-5 text-primary/80 mt-1 shrink-0" />
                        <div>
                          <h4 className="font-semibold">Performance</h4>
                          <p className="text-xs text-muted-foreground">{report.technicalPerformance}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Smile className="h-5 w-5 text-primary/80 mt-1 shrink-0" />
                        <div>
                          <h4 className="font-semibold">UX Score</h4>
                           <p className="text-xs text-muted-foreground">{report.uxScore}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Shield className="h-5 w-5 text-primary/80 mt-1 shrink-0" />
                        <div>
                          <h4 className="font-semibold">Security</h4>
                          <p className="text-xs text-muted-foreground">{report.security}</p>
                        </div>
                      </div>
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
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </SummarySection>
        )}
        
        {architectureDiagramUrl && (
          <SummarySection title="Architecture Diagram" icon={Share2} className="md:col-span-2">
            <div className="w-full aspect-video relative rounded-md overflow-hidden border">
              <Image 
                src={architectureDiagramUrl}
                alt="Generated Architecture Diagram"
                layout="fill"
                objectFit="contain"
                className="bg-muted/30"
              />
            </div>
          </SummarySection>
        )}

        {docPlan && (
            <SummarySection title="Documentation Plan" icon={BookCopy} className="md:col-span-2">
                 <ul className="list-disc list-inside space-y-1">
                    <li>{docPlan.architectureDiagrams.length} architecture diagrams suggested.</li>
                    <li>{docPlan.userFlowsToDocument.length} key user flows identified.</li>
                    <li>{docPlan.apiEndpoints.length} API endpoints proposed for documentation.</li>
                    <li>{docPlan.tutorialIdeas.length} video tutorial ideas generated.</li>
                </ul>
            </SummarySection>
        )}

        {performanceReport && (
            <SummarySection title="Performance Audit" icon={Rocket} className="md:col-span-2">
                <p className="whitespace-pre-wrap">{performanceReport.finalReportSummary}</p>
            </SummarySection>
        )}

        <SummarySection title="Conceptual UI Blueprint" icon={LayoutTemplate}>
          <ul className="list-disc list-inside space-y-1">
            <li>Core Layout (Navigation, Main Content, Footer)</li>
            <li>Potential Screens (e.g., Home, Login, Dashboard, Settings)</li>
            <li>Responsive Design Principles</li>
            <li>Accessibility Considerations</li>
          </ul>
        </SummarySection>

        <SummarySection title="Suggested Tech Stack" icon={Cpu}>
           <ul className="space-y-2">
              {suggestedStack.map((tech) => (
                <li key={tech.name}>
                  <span className="font-semibold">{tech.category}:</span> {tech.name}
                  <p className="text-xs text-muted-foreground pl-2">{tech.reason}</p>
                </li>
              ))}
            </ul>
        </SummarySection>

        <SummarySection title="Context-Aware Code Example" icon={FileCode2} className="md:col-span-2">
           <p>A dynamically generated component based on your app's context.</p>
           <pre className="bg-muted p-2 rounded-md overflow-x-auto mt-2">
             <code className="font-code text-xs block whitespace-pre-wrap">
                {`// src/components/${exampleComponentName || "YourComponent.tsx"}\n${exampleComponentCode.substring(0, 250)}...`}
             </code>
           </pre>
        </SummarySection>
      </div>
    </div>
  );
};

export default SummaryStep;
