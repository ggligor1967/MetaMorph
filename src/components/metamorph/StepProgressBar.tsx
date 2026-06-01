
"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";

interface StepProgressBarProps {
  totalSteps: number;
  currentStep: number;
  completedSteps: Set<number>;
  onStepClick: (step: number) => void;
  icons: LucideIcon[];
}

const StepProgressBar = ({ totalSteps, currentStep, completedSteps, onStepClick, icons }: StepProgressBarProps) => {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <div className="relative flex items-center justify-between w-full mb-8">
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2 -z-10" />
      <div 
        className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 -z-10 transition-all duration-300" 
        style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }} 
      />
      {steps.map((step) => {
        const isCompleted = completedSteps.has(step);
        const isCurrent = step === currentStep;
        const isClickable = completedSteps.has(step - 1) && !isCurrent;
        const Icon = icons[step - 1];

        return (
          <div
            key={step}
            className={cn(
              "relative flex flex-col items-center gap-2 transition-all duration-300",
              isClickable ? "cursor-pointer" : "cursor-default"
            )}
            onClick={() => isClickable && onStepClick(step)}
            aria-label={`Go to step ${step}`}
          >
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border-2 bg-background transition-all duration-300",
                isCurrent ? "border-primary scale-110 shadow-lg" : "border-border",
                isCompleted ? "border-primary bg-primary text-primary-foreground" : "",
                isClickable ? "hover:border-primary hover:scale-110" : ""
              )}
            >
              {isCompleted ? <Check className="w-6 h-6" /> : <Icon className={cn("w-5 h-5", isCurrent ? "text-primary" : "text-muted-foreground")} />}
            </div>
            <span className={cn(
                "absolute -bottom-6 text-xs font-medium transition-all duration-300",
                isCurrent ? 'text-primary' : 'text-muted-foreground'
            )}>
              Step {step}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default StepProgressBar;
