import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';

interface StepCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  stepNumber: number;
  isActive: boolean;
  children: ReactNode;
}

const StepCard = ({ title, description, icon: Icon, stepNumber, isActive, children }: StepCardProps) => {
  if (!isActive) {
    return null;
  }

  return (
    <Card className="w-full shadow-lg transition-all duration-500 ease-in-out animate-in fade-in-0 zoom-in-95">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="bg-primary text-primary-foreground rounded-full p-3 flex items-center justify-center">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="font-headline text-2xl text-primary">
              Step {stepNumber}: {title}
            </CardTitle>
            <CardDescription className="text-md">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
};

export default StepCard;
