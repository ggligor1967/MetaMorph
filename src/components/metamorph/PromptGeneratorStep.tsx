
"use client";

import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import LoadingSpinner from './LoadingSpinner';
import PromptHistoryDisplay from './PromptHistoryDisplay';
import { Wand2, Copy } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useMetaMorph } from '@/context/MetaMorphContext';

const PromptGeneratorStep = () => {
  const {
    appDescription,
    setAppDescription,
    generatedPrompt,
    handleGeneratePrompt,
    isGeneratingPrompt,
    promptHistory,
    handleLoadPromptFromHistory,
    handleDeletePromptFromHistory,
    handleClearPromptHistory,
  } = useMetaMorph();
  
  const { toast } = useToast();

  const handleCopyPrompt = async () => {
    if (!generatedPrompt) {
      toast({ title: "No Prompt to Copy", description: "Please generate a prompt first.", variant: "destructive" });
      return;
    }
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      toast({ title: "Copied!", description: "The prompt has been copied to your clipboard." });
    } catch (err) {
      console.error("Failed to copy prompt: ", err);
      toast({ title: "Copy Error", description: "Could not copy the prompt.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="appDescription" className="text-lg font-medium">
          Describe your app idea
        </Label>
        <Textarea
          id="appDescription"
          placeholder="e.g., A social media app for pet owners, a to-do list with gamification, a recipe discovery platform..."
          value={appDescription}
          onChange={(e) => setAppDescription(e.target.value)}
          rows={5}
          className="mt-2 text-base"
        />
        <p className="text-sm text-muted-foreground mt-1">
          Provide a high-level description of the application you want to build.
        </p>
      </div>

      <Button
        onClick={handleGeneratePrompt}
        disabled={isGeneratingPrompt || !appDescription.trim()}
        size="lg"
        className="w-full md:w-auto"
      >
        {isGeneratingPrompt ? (
          <LoadingSpinner size="sm" />
        ) : (
          <Wand2 className="mr-2 h-5 w-5" />
        )}
        Generate Detailed Prompt
      </Button>

      {generatedPrompt && (
        <div className="mt-6 space-y-2">
          <h3 className="text-xl font-headline font-semibold">Generated AI Prompt:</h3>
          <Textarea
            value={generatedPrompt}
            readOnly
            rows={10}
            className="bg-muted/50 text-base"
          />
          <div className="flex space-x-2 mt-2">
            <Button variant="outline" onClick={handleCopyPrompt}>
              <Copy className="mr-2 h-4 w-4" /> Copy Prompt
            </Button>
          </div>
           <p className="text-sm text-muted-foreground mt-1">
            Review the generated prompt. You can use this in the next step or provide your own.
          </p>
        </div>
      )}

      <PromptHistoryDisplay
        promptHistory={promptHistory}
        onLoadPrompt={handleLoadPromptFromHistory}
        onDeletePrompt={handleDeletePromptFromHistory}
        onClearHistory={handleClearPromptHistory}
      />
    </div>
  );
};

export default PromptGeneratorStep;
