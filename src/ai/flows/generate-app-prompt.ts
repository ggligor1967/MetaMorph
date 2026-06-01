'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const GenerateAppPromptInputSchema = z.object({
  appDescription: z.string().min(1).max(4000).describe('A high-level description of the desired application.'),
});
export type GenerateAppPromptInput = z.infer<typeof GenerateAppPromptInputSchema>;

const GenerateAppPromptOutputSchema = z.object({
  prompt: z.string().min(1).max(8000).describe('A detailed prompt for creating the app based on the user description.'),
});
export type GenerateAppPromptOutput = z.infer<typeof GenerateAppPromptOutputSchema>;

export async function generateAppPrompt(input: GenerateAppPromptInput): Promise<GenerateAppPromptOutput> {
  return generateObject(GenerateAppPromptOutputSchema, `You are an expert in creating detailed prompts for AI-powered application development.
Based on the following high-level description of the desired application, generate a comprehensive and detailed prompt that captures the essence and requirements of the application.
The generated prompt should include key features, functionality, UI/UX considerations, and any specific technologies or libraries that might be relevant.

App Description: ${input.appDescription}`);
}
