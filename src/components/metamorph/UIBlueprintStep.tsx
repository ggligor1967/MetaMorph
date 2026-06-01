
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LayoutDashboard, Smartphone, Tablet, Monitor, Navigation, LogIn, User, Settings, Home, List, FileText } from "lucide-react";
import { useMetaMorph } from "@/context/MetaMorphContext";

const UIBlueprintStep = () => {
  const { userStories, extractedFeatures: features } = useMetaMorph();
  
  const hasAuthFeature = userStories.some(story => story.goal.toLowerCase().includes('login') || story.goal.toLowerCase().includes('register')) || 
                        features.some(feature => feature.toLowerCase().includes('auth') || feature.toLowerCase().includes('user account'));
  
  const hasDataDisplayFeature = userStories.some(story => story.goal.toLowerCase().includes('view a list') || story.goal.toLowerCase().includes('see my dashboard')) ||
                                features.some(feature => feature.toLowerCase().includes('list') || feature.toLowerCase().includes('dashboard') || feature.toLowerCase().includes('feed'));

  const potentialScreens = [
    { name: "Home / Landing", icon: Home, condition: true, description: "The first page users see. Introduces the app and directs them to key actions." },
    { name: "Login / Signup", icon: LogIn, condition: hasAuthFeature, description: "Allows users to create an account or sign in to access personalized features." },
    { name: "User Profile", icon: User, condition: hasAuthFeature, description: "A dedicated space for users to manage their personal information and settings." },
    { name: "Dashboard / Main Feed", icon: List, condition: hasDataDisplayFeature, description: "The central hub where users interact with the app's core content and features." },
    { name: "Settings", icon: Settings, condition: true, description: "Enables users to configure application preferences, notifications, and account details." },
    { name: "Detail View", icon: FileText, condition: features.length > 2, description: "Shows detailed information about a specific item, like a post, product, or profile." },
  ].filter(screen => screen.condition);

  return (
    <div className="space-y-6">
      <p className="text-base">
        Based on the generated user stories, here's a conceptual UI blueprint. This visualizes the core layout and highlights potential screens for your application.
      </p>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Layout Section */}
        <div className="lg:col-span-2">
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5 text-primary" /> Core Application Layout
                    </CardTitle>
                    <CardDescription>A wireframe representing the main structural components.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg p-2 sm:p-4 space-y-2 bg-muted/30 h-[400px] flex flex-col">
                        {/* Navigation */}
                        <div className="border p-2 rounded-md bg-background shadow-sm flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 bg-primary rounded-full"></div>
                                <div className="w-20 h-4 bg-muted rounded-md"></div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="hidden sm:block w-12 h-4 bg-muted rounded"></div>
                                <div className="hidden sm:block w-12 h-4 bg-muted rounded"></div>
                                <div className="w-8 h-8 bg-muted rounded-full"></div>
                            </div>
                        </div>
                        {/* Main Content */}
                        <div className="flex-grow p-4 sm:p-8 border-2 border-dashed rounded-lg bg-background flex items-center justify-center">
                            <div className="text-center text-muted-foreground">
                                <Monitor className="h-10 w-10 mx-auto" />
                                <p className="text-sm mt-2">Main Content Area</p>
                            </div>
                        </div>
                         {/* Footer */}
                         <div className="p-3 text-center bg-background rounded-md shadow-sm shrink-0">
                            <div className="h-3 w-1/3 bg-muted rounded-md mx-auto"></div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* Potential Screens Section */}
        <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-primary" /> Potential Screens
                </CardTitle>
                 <CardDescription>Key screens suggested by your app's features.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                    {potentialScreens.map((screen) => (
                        <li key={screen.name} className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                            <screen.icon className="h-6 w-6 text-primary/80 shrink-0 mt-1" />
                            <div>
                                <h4 className="font-semibold text-sm">{screen.name}</h4>
                                <p className="text-xs text-muted-foreground">{screen.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
              </CardContent>
            </Card>
        </div>
      </div>

       <div className="mt-4 p-4 bg-primary/10 border border-primary/20 rounded-lg">
          <h4 className="font-semibold text-primary flex items-center gap-2"><Tablet className="h-5 w-5" /> Design Considerations</h4>
          <ul className="list-disc list-inside text-sm mt-2 space-y-1">
            <li>Responsive design for various screen sizes (mobile, tablet, desktop).</li>
            <li>Clear visual hierarchy to guide users.</li>
            <li>Consistent branding and style across all screens.</li>
            <li>Accessibility considerations (WCAG compliance).</li>
          </ul>
        </div>
    </div>
  );
};

export default UIBlueprintStep;
