
"use client";

import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import LoadingSpinner from './LoadingSpinner';
import { ClipboardList } from 'lucide-react';
import { useMetaMorph } from '@/context/MetaMorphContext';

const FeatureExtractorStep = () => {
  const {
    promptForExtraction,
    setPromptForExtraction,
    extractedFeatures,
    handleExtractFeatures,
    isExtractingFeatures
  } = useMetaMorph();

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="promptToAnalyze" className="text-lg font-medium">
          Application Prompt for Feature Extraction
        </Label>
        <Textarea
          id="promptToAnalyze"
          placeholder="Paste or edit the detailed application prompt here..."
          value={promptForExtraction}
          onChange={(e) => setPromptForExtraction(e.target.value)}
          rows={10}
          className="mt-2 text-base"
        />
        <p className="text-sm text-muted-foreground mt-1">
          This prompt will be analyzed to identify key features.
        </p>
      </div>

      <Button
        onClick={handleExtractFeatures}
        disabled={isExtractingFeatures || !promptForExtraction.trim()}
        size="lg"
        className="w-full md:w-auto"
      >
        {isExtractingFeatures ? (
          <LoadingSpinner size="sm" />
        ) : (
          <ClipboardList className="mr-2 h-5 w-5" />
        )}
        Extract Features
      </Button>

      {extractedFeatures.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="text-xl font-headline font-semibold">Extracted Features:</h3>
          <div className="flex flex-wrap gap-2">
            {extractedFeatures.map((feature, index) => (
              <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                {feature}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FeatureExtractorStep;
