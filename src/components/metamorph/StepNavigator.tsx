import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

interface StepNavigatorProps {
  currentStep: number;
  totalSteps: number;
  onNext?: () => void;
  onPrev?: () => void;
  onReset?: () => void;
  isNextDisabled?: boolean;
  isNextLoading?: boolean;
  nextLabel?: string;
}

const StepNavigator = ({
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onReset,
  isNextDisabled = false,
  isNextLoading = false,
  nextLabel,
}: StepNavigatorProps) => {
  return (
    <div className="mt-6 flex flex-wrap justify-between items-center gap-4 pt-6 border-t">
      <div className="flex flex-wrap gap-2">
        {currentStep > 1 && onReset && (
          <Button variant="outline" onClick={onReset}>
            <RotateCcw className="mr-2 h-4 w-4" /> Start Over
          </Button>
        )}
        {currentStep > 1 && onPrev && (
          <Button variant="outline" onClick={onPrev}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
        )}
      </div>
      <div>
        {currentStep < totalSteps && onNext && (
          <Button onClick={onNext} disabled={isNextDisabled || isNextLoading} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            {isNextLoading ? 'Processing...' : (nextLabel || 'Next')}
            {!isNextLoading && <ArrowRight className="ml-2 h-4 w-4" />}
          </Button>
        )}
      </div>
    </div>
  );
};

export default StepNavigator;
