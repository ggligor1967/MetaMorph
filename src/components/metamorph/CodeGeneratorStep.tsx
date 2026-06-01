
"use client";

import { FileCode2, AlertTriangle } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import { useMetaMorph } from '@/context/MetaMorphContext';

const CodeGeneratorStep = () => {
  const { 
    isGeneratingCode, 
    exampleComponentCode, 
    exampleComponentName,
    codeGenerationError
  } = useMetaMorph();

  return (
    <div className="space-y-6">
      <p className="text-base">
        Based on your app's context, we've generated a conceptual example of a React component. This code is built with Next.js, TypeScript, and Tailwind CSS.
      </p>
      
      {isGeneratingCode ? (
        <div className="flex flex-col items-center justify-center h-64 bg-muted/50 rounded-lg">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-muted-foreground">Generating relevant code example...</p>
        </div>
      ) : codeGenerationError ? (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
            <h4 className="font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> Code Generation Failed
            </h4>
            <p className="text-sm mt-2">
              We couldn't generate a custom code example for this specific context. This can sometimes happen with highly complex or abstract ideas. Don't worry, the rest of your blueprint is still valid! We're displaying a default example component instead.
            </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <h3 className="text-xl font-headline font-semibold flex items-center gap-2">
          <FileCode2 className="h-5 w-5 text-primary" /> 
          {exampleComponentName || "ExampleReactComponent.tsx"}
        </h3>
        <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
          <code className="font-code text-sm text-muted-foreground whitespace-pre-wrap">
            {exampleComponentCode.trim()}
          </code>
        </pre>
      </div>

      <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
        <h4 className="font-semibold text-primary">Code Generation Principles:</h4>
        <ul className="list-disc list-inside text-sm mt-2 space-y-1">
          <li><strong>Context-Aware:</strong> The component is generated based on your app's features.</li>
          <li><strong>Component-Based:</strong> Structure UI into reusable React components.</li>
          <li><strong>Styling:</strong> Use Tailwind CSS and ShadCN/UI color variables for styling.</li>
          <li><strong>Type Safety:</strong> Use TypeScript for better code quality and maintainability.</li>
        </ul>
      </div>
    </div>
  );
};

export default CodeGeneratorStep;
