
"use client";

import * as React from "react";
import { Moon, Sun, Palette, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Theme = "light" | "dark" | "army-mode" | "ocean-mode";

export function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = React.useState<Theme>("light");

  React.useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("theme") as Theme | null;
      if (storedTheme) {
        setCurrentTheme(storedTheme);
        applyTheme(storedTheme);
      } else {
        // If no theme is stored, check system preference for dark mode
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const initialTheme = prefersDark ? "dark" : "light";
        setCurrentTheme(initialTheme);
        applyTheme(initialTheme);
      }
    } catch (error) {
      console.error("Error accessing localStorage for theme:", error);
      applyTheme("light"); // Fallback to light theme
    }
  }, []);

  const applyTheme = (theme: Theme) => {
    const root = document.documentElement;
    root.classList.remove("light", "dark", "army-mode", "ocean-mode");
    root.classList.add(theme);
  };

  const setTheme = (theme: Theme) => {
    try {
      localStorage.setItem("theme", theme);
    } catch (error) {
      console.error("Error saving theme to localStorage:", error);
    }
    setCurrentTheme(theme);
    applyTheme(theme);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("army-mode")}>
          <Palette className="mr-2 h-4 w-4" />
          Army
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("ocean-mode")}>
          <Waves className="mr-2 h-4 w-4" />
          Ocean
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
