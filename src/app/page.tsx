
"use client";

import AppHeader from '@/components/metamorph/AppHeader';
import { MetaMorphProvider } from '@/context/MetaMorphContext';
import MetaMorphApp from './MetaMorphApp';
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarProvider, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { BotMessageSquare, Lightbulb, ListChecks, UserCheck, Scale, LayoutTemplate, Share2, Cpu, FileCode2, BookCopy, Rocket, CheckCircle } from 'lucide-react';
import { useMetaMorph } from '@/context/MetaMorphContext';
import { cn } from '@/lib/utils';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';

const AppSidebar = () => {
  const { goToStep, currentStep, completedSteps } = useMetaMorph();
  const { open } = useSidebar();

  const stepIcons = [Lightbulb, ListChecks, UserCheck, Scale, LayoutTemplate, Share2, Cpu, FileCode2, BookCopy, Rocket, CheckCircle];
  const stepTitles = [
    "Prompt", "Features", "User Stories", "Benchmark", "UI Blueprint", "Architecture",
    "Tech Stack", "Code", "Docs", "Performance", "Summary"
  ];
  
  return (
    <Sidebar>
      <SidebarHeader className="p-4">
         <div className="flex items-center gap-3">
          <BotMessageSquare className={cn("h-10 w-10 text-primary transition-all", open ? "h-10 w-10" : "h-6 w-6 mx-auto")} />
          <div className={cn("flex flex-col transition-all", open ? "opacity-100" : "opacity-0 h-0")}>
            <h1 className="text-xl font-headline font-bold text-primary">MetaMorph</h1>
            <p className="text-xs text-muted-foreground">AI Blueprinting</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {stepTitles.map((title, index) => {
            const step = index + 1;
            const Icon = stepIcons[index];
            const isClickable = completedSteps.has(step - 1);
            return (
              <SidebarMenuItem key={step}>
                <SidebarMenuButton
                  onClick={() => isClickable && goToStep(step)}
                  isActive={currentStep === step}
                  disabled={!isClickable}
                  tooltip={{ children: title, side: 'right', align: 'center' }}
                >
                  <Icon />
                  <span>{title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}

function AppBody() {
  const { open } = useSidebar();
  return (
      <SidebarInset className={cn("transition-[margin-left] duration-300 ease-in-out", open ? "md:ml-[16rem]" : "md:ml-[3rem]")}>
          <AppHeader>
              <div className="flex items-center gap-2">
                <SidebarTrigger className="md:hidden" />
                <h2 className="text-xl font-semibold hidden md:block">Application Blueprint Generator</h2>
              </div>
              <ThemeSwitcher />
          </AppHeader>
          <main className="container mx-auto p-4 md:p-8 flex-grow flex flex-col items-center print-container">
              <MetaMorphApp />
          </main>
          <footer className="py-6 text-center text-muted-foreground text-sm border-t no-print">
              MetaMorph &copy; {new Date().getFullYear()} - AI App Blueprinting Tool
          </footer>
      </SidebarInset>
  )
}

export default function MetaMorphPage() {
  return (
    <MetaMorphProvider>
      <SidebarProvider>
          <div className="min-h-screen bg-background flex flex-col">
            <AppSidebar />
            <AppBody />
          </div>
      </SidebarProvider>
    </MetaMorphProvider>
  );
}
