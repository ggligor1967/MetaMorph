'use server';

/**
 * @fileOverview Generates a conceptual React component code example based on app features.
 *
 * - generateCodeExample - A function that handles the generation of a code example.
 * - GenerateCodeExampleInput - The input type for the generateCodeExample function.
 * - GenerateCodeExampleOutput - The return type for the generateCodeExample function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const GenerateCodeExampleInputSchema = z.object({
  prompt: z.string().describe('The detailed application prompt.'),
  features: z.array(z.string()).describe('A list of key features for the application.'),
});
export type GenerateCodeExampleInput = z.infer<typeof GenerateCodeExampleInputSchema>;

const GenerateCodeExampleOutputSchema = z.object({
  componentCode: z.string().describe('The generated React component code as a string.'),
  componentName: z.string().describe('The name of the generated component, e.g., "RecipeCard.tsx".'),
});
export type GenerateCodeExampleOutput = z.infer<typeof GenerateCodeExampleOutputSchema>;

export async function generateCodeExample(input: GenerateCodeExampleInput): Promise<GenerateCodeExampleOutput> {
  return generateCodeExampleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCodeExamplePrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: GenerateCodeExampleInputSchema},
  output: {schema: GenerateCodeExampleOutputSchema},
  prompt: `You are an expert Next.js and React developer who creates clean, functional, and production-ready components using TypeScript, Tailwind CSS, and ShadCN/UI.

Based on the application prompt and its key features, generate a single, relevant React component that would be a core part of this application.

**Instructions:**
1.  **Analyze the context:** Understand the core purpose of the application from the prompt and features.
2.  **Choose a relevant component:** Pick one key component to create. For a social media app, it could be a 'PostCard'. For a recipe app, a 'RecipeCard'. For a to-do list, a 'TodoItem'.
3.  **Generate the code:**
    *   Use TypeScript for props and functional components.
    *   Use Tailwind CSS for styling. Use semantic classes and follow the ShadCN/UI design system principles (e.g., bg-card, text-primary, etc.).
    *   Use lucide-react for icons where appropriate.
    *   Do NOT include any comments in the code.
    *   The entire output should be a single block of code.
4.  **Determine the component name:** Provide a suitable file name for the component (e.g., "RecipeCard.tsx").

**Application Context:**

**Prompt:**
{{{prompt}}}

**Key Features:**
{{#each features}}
- {{{this}}}
{{/each}}
`,
});

const generateCodeExampleFlow = ai.defineFlow(
  {
    name: 'generateCodeExampleFlow',
    inputSchema: GenerateCodeExampleInputSchema,
    outputSchema: GenerateCodeExampleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
