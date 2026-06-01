
"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { generateAppPrompt } from '@/ai/flows/generate-app-prompt';
import { extractAppFeatures } from '@/ai/flows/extract-app-features';
import { generateCodeExample } from '@/ai/flows/generate-code-example';
import { generateUserStories, UserStory } from '@/ai/flows/generate-user-stories';
import { suggestTechStack, TechSuggestion } from '@/ai/flows/suggest-tech-stack';
import { benchmarkCompetitors, CompetitorAnalysis } from '@/ai/flows/benchmark-competitors';
import { generateDocumentationPlan, GenerateDocumentationPlanOutput } from '@/ai/flows/generate-documentation-plan';
import { generateArchitectureDiagram } from '@/ai/flows/generate-architecture-diagram';

import { analyzePerformance, AnalyzePerformanceOutput } from '@/ai/flows/analyze-performance';
import { useToast } from "@/hooks/use-toast";

const TOTAL_STEPS = 11;
const PROMPT_HISTORY_KEY = 'metamorphPromptHistory';
const MAX_HISTORY_ITEMS = 10;

const FALLBACK_COMPONENT_CODE = `
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface DefaultCardProps {
  title: string;
  description: string;
}

const DefaultCard: React.FC<DefaultCardProps> = ({ title, description }) => {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{description}</p>
        <Button className="mt-4">Get Started</Button>
      </CardContent>
    </Card>
  );
};

export default DefaultCard;
`;

const FALLBACK_STACK: TechSuggestion[] = [
    { category: 'Frontend Framework', name: 'Next.js', reason: 'A robust React framework for production-grade applications with great performance.' },
    { category: 'Styling', name: 'Tailwind CSS & ShadCN/UI', reason: 'For rapid, modern UI development with utility-first classes and accessible components.' },
    { category: 'Backend', name: 'Node.js with Express/Next.js API Routes', reason: 'A flexible and widely-used choice for building scalable backends.' },
    { category: 'Database', name: 'PostgreSQL', reason: 'A powerful, open-source object-relational database system with a strong reputation for reliability.' },
];

interface MetaMorphContextType {
  currentStep: number;
  appDescription: string;
  setAppDescription: (desc: string) => void;
  generatedPrompt: string;
  promptForExtraction: string;
  setPromptForExtraction: (prompt: string) => void;
  extractedFeatures: string[];
  userStories: UserStory[];
  competitorReport: CompetitorAnalysis[];
  suggestedStack: TechSuggestion[];
  docPlan: GenerateDocumentationPlanOutput | null;
  performanceReport: AnalyzePerformanceOutput | null;
  architectureDiagramMermaid: string | null;
  diagramGenerationError: boolean;
  promptHistory: string[];
  isGeneratingPrompt: boolean;
  isExtractingFeatures: boolean;
  isGeneratingUserStories: boolean;
  isBenchmarking: boolean;
  isGeneratingDiagram: boolean;
  isGeneratingCode: boolean;
  isGeneratingStack: boolean;
  isGeneratingDocPlan: boolean;
  isGeneratingPerformanceReport: boolean;
  exampleComponentCode: string;
  exampleComponentName: string;
  codeGenerationError: boolean;
  handleGeneratePrompt: () => Promise<void>;
  handleExtractFeatures: () => Promise<void>;
  handleBenchmarkCompetitors: (competitors: string[]) => Promise<void>;
  handleLoadPromptFromHistory: (prompt: string) => void;
  handleDeletePromptFromHistory: (index: number) => void;
  handleClearPromptHistory: () => void;
  nextStep: () => Promise<void>;
  prevStep: () => void;
  goToStep: (step: number) => void;
  resetApp: () => void;
  isNextDisabledForStep: () => boolean;
  isNextLoading: boolean;
  getNextButtonLabel: () => string;
  TOTAL_STEPS: number;
  completedSteps: Set<number>;
}

const MetaMorphContext = createContext<MetaMorphContextType | undefined>(undefined);

export const MetaMorphProvider = ({ children }: { children: ReactNode }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState(new Set([0]));
  const [appDescription, setAppDescription] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [promptForExtraction, setPromptForExtraction] = useState('');
  const [extractedFeatures, setExtractedFeatures] = useState<string[]>([]);
  const [userStories, setUserStories] = useState<UserStory[]>([]);
  const [competitorReport, setCompetitorReport] = useState<CompetitorAnalysis[]>([]);
  const [suggestedStack, setSuggestedStack] = useState<TechSuggestion[]>(FALLBACK_STACK);
  const [docPlan, setDocPlan] = useState<GenerateDocumentationPlanOutput | null>(null);
  const [performanceReport, setPerformanceReport] = useState<AnalyzePerformanceOutput | null>(null);
  const [architectureDiagramMermaid, setArchitectureDiagramMermaid] = useState<string | null>(null);
  const [diagramGenerationError, setDiagramGenerationError] = useState(false);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);

  const [exampleComponentCode, setExampleComponentCode] = useState(FALLBACK_COMPONENT_CODE);
  const [exampleComponentName, setExampleComponentName] = useState('DefaultCard.tsx');
  const [codeGenerationError, setCodeGenerationError] = useState(false);

  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isExtractingFeatures, setIsExtractingFeatures] = useState(false);
  const [isGeneratingUserStories, setIsGeneratingUserStories] = useState(false);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [isGeneratingDiagram, setIsGeneratingDiagram] = useState(false);
  const [isGeneratingStack, setIsGeneratingStack] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [isGeneratingDocPlan, setIsGeneratingDocPlan] = useState(false);
  const [isGeneratingPerformanceReport, setIsGeneratingPerformanceReport] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(PROMPT_HISTORY_KEY);
      if (storedHistory) {
        setPromptHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Error loading prompt history from localStorage:", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROMPT_HISTORY_KEY, JSON.stringify(promptHistory));
    } catch (error) {
      console.error("Error saving prompt history to localStorage:", error);
    }
  }, [promptHistory]);

  useEffect(() => {
    if (generatedPrompt) {
      setPromptForExtraction(generatedPrompt);
    }
  }, [generatedPrompt]);

  const handleApiError = useCallback((error: unknown, genericMessage: string) => {
    console.error(genericMessage, error);
    const errorMessage = error instanceof Error ? error.message : '';
    
    if (errorMessage.includes('429')) {
      toast({ 
        title: "API Quota Exceeded", 
        description: "You have exceeded your daily limit for the AI model. Please try again later.", 
        variant: "destructive" 
      });
    } else if (errorMessage.includes('503')) {
      toast({
        title: "Service Unavailable",
        description: "The AI model is temporarily overloaded. Please try again in a few moments.",
        variant: "destructive",
      });
    } else {
      toast({ 
        title: "Error", 
        description: "An unexpected error occurred. Please try again.", 
        variant: "destructive" 
      });
    }
  }, [toast]);

  const handleGeneratePrompt = useCallback(async () => {
    if (!appDescription.trim()) {
      toast({ title: "Input Required", description: "Please describe your app idea.", variant: "destructive" });
      return;
    }
    setIsGeneratingPrompt(true);
    try {
      const result = await generateAppPrompt({ appDescription });
      setGeneratedPrompt(result.prompt);
      setCompletedSteps(prev => new Set(prev).add(1));
      
      setPromptHistory(prevHistory => {
        const filteredHistory = prevHistory.filter(p => p !== result.prompt);
        const updatedHistory = [result.prompt, ...filteredHistory];
        return updatedHistory.slice(0, MAX_HISTORY_ITEMS);
      });

      toast({ title: "Prompt Generated!", description: "The AI prompt has been successfully created." });
    } catch (error) {
      handleApiError(error, "Error generating prompt:");
    } finally {
      setIsGeneratingPrompt(false);
    }
  }, [appDescription, toast, handleApiError]);

  const handleExtractFeatures = useCallback(async () => {
    if (!promptForExtraction.trim()) {
      toast({ title: "Input Required", description: "Please provide a prompt to analyze.", variant: "destructive" });
      return;
    }
    setIsExtractingFeatures(true);
    try {
      const result = await extractAppFeatures({ prompt: promptForExtraction });
      setExtractedFeatures(result.features);
      setCompletedSteps(prev => new Set(prev).add(2));
      toast({ title: "Features Extracted!", description: "Key features have been identified." });
    } catch (error) {
      handleApiError(error, "Error extracting features:");
    } finally {
      setIsExtractingFeatures(false);
    }
  }, [promptForExtraction, toast, handleApiError]);

  const handleGenerateUserStories = useCallback(async () => {
    if (extractedFeatures.length === 0) {
      toast({ title: "Cannot Generate Stories", description: "Please extract features first.", variant: "destructive" });
      return;
    }
    setIsGeneratingUserStories(true);
    try {
      const result = await generateUserStories({ features: extractedFeatures });
      setUserStories(result.userStories);
      setCompletedSteps(prev => new Set(prev).add(3));
      toast({ title: "User Stories Generated!", description: "User stories have been created from features." });
    } catch (error) {
      handleApiError(error, "Error generating user stories:");
    } finally {
      setIsGeneratingUserStories(false);
    }
  }, [extractedFeatures, toast, handleApiError]);

  const handleBenchmarkCompetitors = useCallback(async (competitors: string[]) => {
    if (extractedFeatures.length === 0 || competitors.length === 0) {
        toast({ title: "Cannot Run Analysis", description: "Please provide features and competitors.", variant: "destructive" });
        return;
    }
    setIsBenchmarking(true);
    try {
        const result = await benchmarkCompetitors({ features: extractedFeatures, competitors });
        setCompetitorReport(result.report);
        setCompletedSteps(prev => new Set(prev).add(4));
        toast({ title: "Analysis Complete!", description: "Competitor benchmark has been generated." });
    } catch (error) {
        handleApiError(error, "Error benchmarking competitors:");
    } finally {
        setIsBenchmarking(false);
    }
  }, [extractedFeatures, toast, handleApiError]);

  const handleGenerateDiagram = useCallback(async () => {
    if (extractedFeatures.length === 0) {
      toast({ title: "Cannot Generate Diagram", description: "Please extract features first.", variant: "destructive" });
      return;
    }
    setIsGeneratingDiagram(true);
    setDiagramGenerationError(false);
    try {
      const result = await generateArchitectureDiagram({
        features: extractedFeatures,
        appDescription,
      });
      setArchitectureDiagramMermaid(result.mermaidDefinition);
      setCompletedSteps(prev => new Set(prev).add(6));
      toast({ title: "Diagram Generated!", description: "Architecture diagram has been created." });
    } catch (error) {
      handleApiError(error, "Error generating diagram:");
      setDiagramGenerationError(true);
      setCompletedSteps(prev => new Set(prev).add(6)); // Mark as complete even on error to allow user to proceed
    } finally {
      setIsGeneratingDiagram(false);
    }
  }, [appDescription, extractedFeatures, toast, handleApiError]);

  const handleSuggestStack = useCallback(async () => {
    if (extractedFeatures.length === 0) {
      setCompletedSteps(prev => new Set(prev).add(7));
      return;
    }
    setIsGeneratingStack(true);
    try {
        const result = await suggestTechStack({ features: extractedFeatures });
        setSuggestedStack(result.stack);
        setCompletedSteps(prev => new Set(prev).add(7));
        toast({ title: "Tech Stack Suggested!", description: "A custom tech stack has been recommended." });
    } catch (error) {
        handleApiError(error, "Error suggesting tech stack:");
        setSuggestedStack(FALLBACK_STACK);
        setCompletedSteps(prev => new Set(prev).add(7));
    } finally {
        setIsGeneratingStack(false);
    }
  }, [extractedFeatures, toast, handleApiError]);

  const handleGenerateCodeExample = useCallback(async () => {
    if (!generatedPrompt || extractedFeatures.length === 0) {
      setCompletedSteps(prev => new Set(prev).add(8));
      return; 
    }
    setIsGeneratingCode(true);
    setCodeGenerationError(false);
    try {
      const result = await generateCodeExample({ prompt: generatedPrompt, features: extractedFeatures });
      setExampleComponentCode(result.componentCode);
      setExampleComponentName(result.componentName);
      setCompletedSteps(prev => new Set(prev).add(8));
      toast({ title: "Code Example Generated!", description: "A context-aware code example has been created." });
    } catch (error) {
      handleApiError(error, "Error generating code example:");
      setExampleComponentCode(FALLBACK_COMPONENT_CODE);
      setExampleComponentName('DefaultCard.tsx');
      setCodeGenerationError(true);
      setCompletedSteps(prev => new Set(prev).add(8));
    } finally {
      setIsGeneratingCode(false);
    }
  }, [generatedPrompt, extractedFeatures, toast, handleApiError]);

   const handleGenerateDocPlan = useCallback(async () => {
    if (extractedFeatures.length === 0 || userStories.length === 0) {
      toast({ title: "Cannot Generate Plan", description: "Please generate features and user stories first.", variant: "destructive" });
      return;
    }
    setIsGeneratingDocPlan(true);
    try {
      const result = await generateDocumentationPlan({ features: extractedFeatures, userStories });
      setDocPlan(result);
      setCompletedSteps(prev => new Set(prev).add(9));
      toast({ title: "Documentation Plan Generated!", description: "A documentation plan has been created." });
    } catch (error) {
      handleApiError(error, "Error generating documentation plan:");
    } finally {
      setIsGeneratingDocPlan(false);
    }
  }, [extractedFeatures, userStories, toast, handleApiError]);

   const handleGeneratePerformanceReport = useCallback(async () => {
    if (extractedFeatures.length === 0) {
      toast({ title: "Cannot Generate Report", description: "Please extract features first.", variant: "destructive" });
      return;
    }
    setIsGeneratingPerformanceReport(true);
    try {
      const result = await analyzePerformance({ features: extractedFeatures, componentCode: exampleComponentCode });
      setPerformanceReport(result);
      setCompletedSteps(prev => new Set(prev).add(10));
      toast({ title: "Performance Report Generated!", description: "An analysis and optimization report has been created." });
    } catch (error) {
      handleApiError(error, "Error generating performance report:");
    } finally {
      setIsGeneratingPerformanceReport(false);
    }
  }, [extractedFeatures, exampleComponentCode, toast, handleApiError]);


  const handleLoadPromptFromHistory = useCallback((promptToLoad: string) => {
    setGeneratedPrompt(promptToLoad);
    setPromptForExtraction(promptToLoad);
    setCompletedSteps(prev => new Set(prev).add(1));
    toast({ title: "Prompt Loaded", description: "Prompt loaded from history into current fields." });
  }, [toast]);

  const handleDeletePromptFromHistory = useCallback((indexToDelete: number) => {
    setPromptHistory(prevHistory => prevHistory.filter((_, index) => index !== indexToDelete));
    toast({ title: "Prompt Deleted", description: "Prompt removed from history." });
  }, [toast]);

  const handleClearPromptHistory = useCallback(() => {
    setPromptHistory([]);
    toast({ title: "History Cleared", description: "All prompts have been removed from history." });
  }, [toast]);

  const nextStep = useCallback(async () => {
    if (currentStep === 1 && !completedSteps.has(1)) {
      toast({ title: "Action Required", description: "Please generate a prompt before proceeding.", variant: "destructive"});
      return;
    }
    if (currentStep === 2 && !completedSteps.has(2)) {
      toast({ title: "Action Required", description: "Please extract features before proceeding.", variant: "destructive"});
      return;
    }
     if (currentStep === 5 && !completedSteps.has(5)) {
      setCompletedSteps(prev => new Set(prev).add(5));
    }


    const nextStepValue = Math.min(currentStep + 1, TOTAL_STEPS);
    
    if (nextStepValue > currentStep) {
        setCompletedSteps(prev => new Set(prev).add(currentStep));
    }
    
    if (nextStepValue === 3 && !completedSteps.has(3) && !isGeneratingUserStories) {
      await handleGenerateUserStories();
    }
    if (nextStepValue === 6 && !completedSteps.has(6) && !isGeneratingDiagram) {
      await handleGenerateDiagram();
    }
    if (nextStepValue === 7 && !completedSteps.has(7) && !isGeneratingStack) {
      await handleSuggestStack();
    }
    if (nextStepValue === 8 && !completedSteps.has(8) && !isGeneratingCode) {
      await handleGenerateCodeExample();
    }
    if (nextStepValue === 9 && !completedSteps.has(9) && !isGeneratingDocPlan) {
      await handleGenerateDocPlan();
    }
    if (nextStepValue === 10 && !completedSteps.has(10) && !isGeneratingPerformanceReport) {
      await handleGeneratePerformanceReport();
    }
    
    setCurrentStep(nextStepValue);

  }, [currentStep, completedSteps, toast, handleGenerateCodeExample, handleGenerateUserStories, handleSuggestStack, handleGenerateDiagram, handleGenerateDocPlan, handleGeneratePerformanceReport, isGeneratingCode, isGeneratingStack, isGeneratingUserStories, isGeneratingDiagram, isGeneratingDocPlan, isGeneratingPerformanceReport]);

  const prevStep = useCallback(() => setCurrentStep((prev) => Math.max(prev - 1, 1)), []);

      const ensureStepData = useCallback((step: number) => {
        if (step === 3 && !completedSteps.has(3) && !isGeneratingUserStories) {
          void handleGenerateUserStories();
        }
        if (step === 6 && !completedSteps.has(6) && !isGeneratingDiagram) {
          void handleGenerateDiagram();
        }
        if (step === 7 && !completedSteps.has(7) && !isGeneratingStack) {
          void handleSuggestStack();
        }
        if (step === 8 && !completedSteps.has(8) && !isGeneratingCode) {
          void handleGenerateCodeExample();
        }
        if (step === 9 && !completedSteps.has(9) && !isGeneratingDocPlan) {
          void handleGenerateDocPlan();
        }
        if (step === 10 && !completedSteps.has(10) && !isGeneratingPerformanceReport) {
          void handleGeneratePerformanceReport();
        }
      }, [completedSteps, handleGenerateCodeExample, handleGenerateDiagram, handleGenerateDocPlan, handleGeneratePerformanceReport, handleGenerateUserStories, handleSuggestStack, isGeneratingCode, isGeneratingDiagram, isGeneratingDocPlan, isGeneratingPerformanceReport, isGeneratingStack, isGeneratingUserStories]);
  
      const goToStep = useCallback((step: number) => {
    if (completedSteps.has(step - 1) && step !== currentStep) {
      setCurrentStep(step);
          ensureStepData(step);
    }
      }, [completedSteps, currentStep, ensureStepData]);

  const resetApp = useCallback(() => {
    setCurrentStep(1);
    setAppDescription('');
    setGeneratedPrompt('');
    setPromptForExtraction('');
    setExtractedFeatures([]);
    setUserStories([]);
    setCompetitorReport([]);
    setSuggestedStack(FALLBACK_STACK);
    setDocPlan(null);
    setPerformanceReport(null);
    setArchitectureDiagramMermaid(null);
    setDiagramGenerationError(false);
    setExampleComponentCode(FALLBACK_COMPONENT_CODE);
    setExampleComponentName('DefaultCard.tsx');
    setCodeGenerationError(false);
    setCompletedSteps(new Set([0]));
    toast({ title: "Process Reset", description: "You can start over with a new app idea." });
  }, [toast]);

  const isNextDisabledForStep = useCallback(() => {
    if (isGeneratingPrompt || isExtractingFeatures || isGeneratingCode || isGeneratingUserStories || isGeneratingStack || isBenchmarking || isGeneratingDocPlan || isGeneratingDiagram || isGeneratingPerformanceReport) return true;
    if (currentStep === 1 && !completedSteps.has(1)) return true;
    if (currentStep === 2 && !completedSteps.has(2)) return true;
    if (currentStep === 3 && isGeneratingUserStories) return true;
    if (currentStep === 4 && competitorReport.length === 0 && !isBenchmarking) return false; // Allow to skip
    if (currentStep === 4 && !completedSteps.has(4) && competitorReport.length === 0) return false;
    if (currentStep === 6 && isGeneratingDiagram) return true;
    if (currentStep === 7 && isGeneratingStack) return true;
    if (currentStep === 8 && isGeneratingCode) return true;
    if (currentStep === 9 && isGeneratingDocPlan) return true;
    if (currentStep === 10 && isGeneratingPerformanceReport) return true;
    return false;
  }, [currentStep, completedSteps, isGeneratingPrompt, isExtractingFeatures, isGeneratingCode, isGeneratingUserStories, isGeneratingStack, isBenchmarking, competitorReport.length, isGeneratingDocPlan, isGeneratingDiagram, isGeneratingPerformanceReport]);
  
  const isNextLoading = isGeneratingUserStories || isGeneratingStack || isGeneratingCode || isBenchmarking || isGeneratingDocPlan || isGeneratingDiagram || isGeneratingPerformanceReport;

  const getNextButtonLabel = useCallback(() => {
    if (currentStep === 1 && isGeneratingPrompt) return "Generating...";
    if (currentStep === 2 && isExtractingFeatures) return "Extracting...";
    if (currentStep === 3 && isGeneratingUserStories) return "Generating Stories...";
    if (currentStep === 4 && isBenchmarking) return "Analyzing...";
    if (currentStep === 6 && isGeneratingDiagram) return "Generating Diagram...";
    if (currentStep === 7 && isGeneratingStack) return "Suggesting Stack...";
    if (currentStep === 8 && isGeneratingCode) return "Generating Code...";
    if (currentStep === 9 && isGeneratingDocPlan) return "Planning Docs...";
    if (currentStep === 10 && isGeneratingPerformanceReport) return "Analyzing Performance...";
    if (currentStep === TOTAL_STEPS - 1) return "View Summary";
     if (currentStep === 4 && competitorReport.length === 0 && !isBenchmarking) return "Skip & Next";
    return "Next";
  }, [currentStep, isGeneratingPrompt, isExtractingFeatures, isGeneratingCode, isGeneratingUserStories, isGeneratingStack, isBenchmarking, isGeneratingDocPlan, isGeneratingDiagram, competitorReport.length, isGeneratingPerformanceReport]);

  const value = {
    currentStep,
    appDescription,
    setAppDescription,
    generatedPrompt,
    promptForExtraction,
    setPromptForExtraction,
    extractedFeatures,
    userStories,
    competitorReport,
    suggestedStack,
    docPlan,
    performanceReport,
    architectureDiagramMermaid,
    diagramGenerationError,
    promptHistory,
    isGeneratingPrompt,
    isExtractingFeatures,
    isGeneratingUserStories,
    isBenchmarking,
    isGeneratingDiagram,
    isGeneratingCode,
    isGeneratingStack,
    isGeneratingDocPlan,
    isGeneratingPerformanceReport,
    exampleComponentCode,
    exampleComponentName,
    codeGenerationError,
    handleGeneratePrompt,
    handleExtractFeatures,
    handleBenchmarkCompetitors,
    handleLoadPromptFromHistory,
    handleDeletePromptFromHistory,
    handleClearPromptHistory,
    nextStep,
    prevStep,
    goToStep,
    resetApp,
    isNextDisabledForStep,
    isNextLoading,
    getNextButtonLabel,
    TOTAL_STEPS,
    completedSteps,
  };

  return (
    <MetaMorphContext.Provider value={value}>
      {children}
    </MetaMorphContext.Provider>
  );
};

export const useMetaMorph = () => {
  const context = useContext(MetaMorphContext);
  if (context === undefined) {
    throw new Error('useMetaMorph must be used within a MetaMorphProvider');
  }
  return context;
};

    
