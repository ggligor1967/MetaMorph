
"use client";

import { Badge } from '@/components/ui/badge';
import LoadingSpinner from './LoadingSpinner';
import { UserCheck } from 'lucide-react';
import { useMetaMorph } from '@/context/MetaMorphContext';

const UserStoriesStep = () => {
  const {
    extractedFeatures,
    userStories,
    isGeneratingUserStories
  } = useMetaMorph();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Extracted Features for Context:</h3>
        <div className="flex flex-wrap gap-2 mt-2">
            {extractedFeatures.map((feature, index) => (
              <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                {feature}
              </Badge>
            ))}
        </div>
         <p className="text-sm text-muted-foreground mt-2">
          We use these features to generate relevant user stories.
        </p>
      </div>

      {isGeneratingUserStories ? (
        <div className="flex flex-col items-center justify-center h-64 bg-muted/50 rounded-lg">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Generating user stories...</p>
        </div>
      ) : userStories.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-xl font-headline font-semibold flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" /> Generated User Stories:
          </h3>
          <div className="space-y-3 p-4 border rounded-lg bg-background max-h-96 overflow-y-auto">
            {userStories.map((story, index) => (
              <div key={index} className="p-3 rounded-lg bg-card border shadow-sm">
                <p className="text-base text-foreground">
                    As a <strong className="font-semibold text-primary">{story.role}</strong>, 
                    I want to <strong className="font-semibold text-primary">{story.goal}</strong>, 
                    so that <strong className="font-semibold text-primary">{story.reason}</strong>.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStoriesStep;
