'use server';

/**
 * @fileOverview This file defines a Genkit flow that generates a detailed prompt for creating an app based on a high-level description provided by the user.
 *
 * - generateAppPrompt - A function that takes a user's app description and returns a detailed prompt for app creation.
 * - GenerateAppPromptInput - The input type for the generateAppPrompt function.
 * - GenerateAppPromptOutput - The return type for the generateAppPrompt function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const GenerateAppPromptInputSchema = z.object({
  appDescription: z.string().describe('A high-level description of the desired application.'),
});
export type GenerateAppPromptInput = z.infer<typeof GenerateAppPromptInputSchema>;

const GenerateAppPromptOutputSchema = z.object({
  prompt: z.string().describe('A detailed prompt for creating the app based on the user description.'),
});
export type GenerateAppPromptOutput = z.infer<typeof GenerateAppPromptOutputSchema>;

export async function generateAppPrompt(input: GenerateAppPromptInput): Promise<GenerateAppPromptOutput> {
  return generateAppPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAppPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: GenerateAppPromptInputSchema},
  output: {schema: GenerateAppPromptOutputSchema},
  prompt: `You are an expert in creating detailed prompts for AI-powered application development.
  Based on the following high-level description of the desired application, generate a comprehensive and detailed prompt that captures the essence and requirements of the application.
  The generated prompt should include key features, functionality, UI/UX considerations, and any specific technologies or libraries that might be relevant.

  App Description: {{{appDescription}}}
  `,
});

const generateAppPromptFlow = ai.defineFlow(
  {
    name: 'generateAppPromptFlow',
    inputSchema: GenerateAppPromptInputSchema,
    outputSchema: GenerateAppPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
