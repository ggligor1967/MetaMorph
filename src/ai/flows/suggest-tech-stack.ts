'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const SuggestTechStackInputSchema = z.object({
  features: z.array(z.string().min(1).max(200)).min(1).max(25).describe('A list of key features for the application.'),
});
export type SuggestTechStackInput = z.infer<typeof SuggestTechStackInputSchema>;

const TechSuggestionSchema = z.object({
  category: z.string().min(1).max(120).describe("The category of the technology (e.g., 'Frontend Framework', 'Database', 'Authentication')."),
  name: z.string().min(1).max(160).describe("The name of the suggested technology."),
  reason: z.string().min(1).max(1000).describe("A brief reason why this technology is a good fit for the given features."),
});

const SuggestTechStackOutputSchema = z.object({
  stack: z.array(TechSuggestionSchema).min(1).max(15).describe('A list of technology suggestions.'),
});
export type SuggestTechStackOutput = z.infer<typeof SuggestTechStackOutputSchema>;
export type TechSuggestion = z.infer<typeof TechSuggestionSchema>;

export async function suggestTechStack(input: SuggestTechStackInput): Promise<SuggestTechStackOutput> {
  return generateObject(SuggestTechStackOutputSchema, `You are an expert Solutions Architect. Suggest a technology stack for an application with these features. Always include Frontend Framework (default Next.js), Styling (default Tailwind CSS & ShadCN/UI), Backend, and Database. Add others as needed.

Key Features:
${input.features.map(f => `- ${f}`).join('\n')}`);
}
