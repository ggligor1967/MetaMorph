
"use client";

import StepCard from '@/components/metamorph/StepCard';
import PromptGeneratorStep from '@/components/metamorph/PromptGeneratorStep';
import FeatureExtractorStep from '@/components/metamorph/FeatureExtractorStep';
import UserStoriesStep from '@/components/metamorph/UserStoriesStep';
import BenchmarkStep from '@/components/metamorph/BenchmarkStep';
import UIBlueprintStep from '@/components/metamorph/UIBlueprintStep';
import ArchitectureVisualizerStep from '@/components/metamorph/ArchitectureVisualizerStep';
import TechSuggestorStep from '@/components/metamorph/TechSuggestorStep';
import CodeGeneratorStep from '@/components/metamorph/CodeGeneratorStep';
import DocumentationPlanStep from '@/components/metamorph/DocumentationPlanStep';
import PerformanceAnalyzerStep from '@/components/metamorph/PerformanceAnalyzerStep';
import SummaryStep from '@/components/metamorph/SummaryStep';
import StepNavigator from '@/components/metamorph/StepNavigator';
import { useMetaMorph } from '@/context/MetaMorphContext';
import { Lightbulb, ListChecks, UserCheck, Scale, LayoutTemplate, Share2, Cpu, FileCode2, BookCopy, Rocket, CheckCircle } from 'lucide-react';
import StepProgressBar from '@/components/metamorph/StepProgressBar';

const icons = [Lightbulb, ListChecks, UserCheck, Scale, LayoutTemplate, Share2, Cpu, FileCode2, BookCopy, Rocket, CheckCircle];
const titles = [
  "AI Prompt Generator",
  "Feature Extractor",
  "User Story Generator",
  "Benchmark Competitors",
  "UI Blueprinter",
  "Architecture Visualizer",
  "Tech Stack Suggestor",
  "Code Generator",
  "Dynamic Documentation",
  "Performance & Optimization",
  "Summary & Results"
];
const descriptions = [
  "Craft a detailed AI prompt from your app idea.",
  "Identify key features from the application prompt.",
  "Generate user stories from the extracted features.",
  "Compare your app against competitors.",
  "Visualize a basic UI layout and screen flow.",
  "Generate a high-level architecture diagram.",
  "Get recommendations for front-end technologies.",
  "See conceptual code examples for your app.",
  "Generate a plan for your project's documentation.",
  "Get a report on performance optimization.",
  "Review your complete application blueprint."
];

export default function MetaMorphApp() {
  const {
    currentStep,
    TOTAL_STEPS,
    nextStep,
    prevStep,
    resetApp,
    isNextDisabledForStep,
    isNextLoading,
    getNextButtonLabel,
    completedSteps,
    goToStep
  } = useMetaMorph();

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <PromptGeneratorStep />;
      case 2:
        return <FeatureExtractorStep />;
      case 3:
        return <UserStoriesStep />;
      case 4:
        return <BenchmarkStep />;
      case 5:
        return <UIBlueprintStep />;
      case 6:
        return <ArchitectureVisualizerStep />;
      case 7:
        return <TechSuggestorStep />;
      case 8:
        return <CodeGeneratorStep />;
      case 9:
        return <DocumentationPlanStep />;
      case 10:
        return <PerformanceAnalyzerStep />;
      case 11:
        return <SummaryStep />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-4xl space-y-8">
      <StepProgressBar 
        totalSteps={TOTAL_STEPS} 
        currentStep={currentStep} 
        completedSteps={completedSteps} 
        onStepClick={goToStep}
        icons={icons}
      />
      <StepCard
        title={titles[currentStep - 1]}
        description={descriptions[currentStep - 1]}
        icon={icons[currentStep - 1]}
        stepNumber={currentStep}
        isActive={true}
      >
        {renderStepContent()}
        <StepNavigator
          currentStep={currentStep}
          totalSteps={TOTAL_STEPS}
          onNext={currentStep < TOTAL_STEPS ? nextStep : undefined}
          onPrev={currentStep > 1 ? prevStep : undefined}
          onReset={resetApp}
          isNextDisabled={isNextDisabledForStep()}
          isNextLoading={isNextLoading}
          nextLabel={getNextButtonLabel()}
        />
      </StepCard>
    </div>
  );
}
