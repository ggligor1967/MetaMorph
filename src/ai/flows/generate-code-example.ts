'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const GenerateCodeExampleInputSchema = z.object({
  prompt: z.string().min(1).max(10000).describe('The detailed application prompt.'),
  features: z.array(z.string().min(1).max(200)).min(1).max(25).describe('A list of key features for the application.'),
});
export type GenerateCodeExampleInput = z.infer<typeof GenerateCodeExampleInputSchema>;

const GenerateCodeExampleOutputSchema = z.object({
  componentCode: z.string().min(1).max(20000).describe('The generated React component code as a string.'),
  componentName: z.string().min(1).max(120).describe('The name of the generated component, e.g., "RecipeCard.tsx".'),
});
export type GenerateCodeExampleOutput = z.infer<typeof GenerateCodeExampleOutputSchema>;

export async function generateCodeExample(input: GenerateCodeExampleInput): Promise<GenerateCodeExampleOutput> {
  return generateObject(GenerateCodeExampleOutputSchema, `You are an expert Next.js developer. Generate a single, relevant React component using TypeScript, Tailwind CSS, and ShadCN/UI principles. Choose one key component (e.g., PostCard, RecipeCard, TodoItem). No comments in code. Provide componentCode and componentName (e.g., "RecipeCard.tsx").

Application Prompt: ${input.prompt}

Key Features:
${input.features.map(f => `- ${f}`).join('\n')}`);
}
