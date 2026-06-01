
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, History, ClipboardPaste, Eraser } from 'lucide-react';

interface PromptHistoryDisplayProps {
  promptHistory: string[];
  onLoadPrompt: (prompt: string) => void;
  onDeletePrompt: (index: number) => void;
  onClearHistory: () => void;
}

const PromptHistoryDisplay = ({
  promptHistory,
  onLoadPrompt,
  onDeletePrompt,
  onClearHistory,
}: PromptHistoryDisplayProps) => {
  if (!promptHistory || promptHistory.length === 0) {
    return (
      <Card className="mt-6 border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-medium">
            <History className="h-5 w-5 text-primary" /> Prompt History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No saved prompts in history yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-8 shadow-md">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-headline text-primary">
            <History className="h-6 w-6" /> Prompt History
          </CardTitle>
          {promptHistory.length > 0 && (
            <Button variant="outline" size="sm" onClick={onClearHistory} className="text-destructive hover:bg-destructive/10">
              <Eraser className="mr-2 h-4 w-4" /> Clear All
            </Button>
          )}
        </div>
        <CardDescription className="pt-1">Previously generated prompts. Click to load or delete.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[250px] w-full pr-3 border rounded-md p-2 bg-background">
          <ul className="space-y-3">
            {promptHistory.map((prompt, index) => (
              <li 
                key={index} 
                className="p-3 border rounded-lg bg-card hover:shadow-lg hover:border-primary/50 transition-all duration-200"
              >
                <p className="text-sm text-foreground/90 mb-3 line-clamp-3">
                  {prompt}
                  <span className="sr-only">{prompt}</span>
                </p>
                <div className="flex space-x-2 justify-end">
                  <Button variant="secondary" size="sm" onClick={() => onLoadPrompt(prompt)} className="gap-1.5">
                    <ClipboardPaste className="h-4 w-4" /> Load
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onDeletePrompt(index)} className="text-destructive hover:bg-destructive/10 hover:text-destructive gap-1.5">
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default PromptHistoryDisplay;
