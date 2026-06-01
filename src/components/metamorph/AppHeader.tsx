import { cn } from '@/lib/utils';
import { BotMessageSquare } from 'lucide-react';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { SidebarTrigger } from '../ui/sidebar';

const AppHeader = ({children}: {children?: React.ReactNode}) => {
  return (
    <header className="py-4 px-4 md:px-8 bg-card border-b shadow-sm flex items-center justify-between no-print">
      {children ? (
        children
      ) : (
        <>
          <div className="flex items-center gap-3">
            <BotMessageSquare className="h-10 w-10 text-primary" />
            <div>
              <h1 className="text-3xl font-headline font-bold text-primary">MetaMorph</h1>
              <p className="text-sm text-muted-foreground">AI-Powered Application Blueprinting</p>
            </div>
          </div>
          <ThemeSwitcher />
        </>
      )}
    </header>
  );
};

export default AppHeader;
