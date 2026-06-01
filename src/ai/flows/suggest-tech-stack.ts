'use server';

/**
 * @fileOverview Suggests a technology stack based on application features.
 *
 * - suggestTechStack - A function that handles suggesting a tech stack.
 * - SuggestTechStackInput - The input type for the suggestTechStack function.
 * - SuggestTechStackOutput - The return type for the suggestTechStack function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const SuggestTechStackInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
});
export type SuggestTechStackInput = z.infer<typeof SuggestTechStackInputSchema>;

const TechSuggestionSchema = z.object({
    category: z.string().describe("The category of the technology (e.g., 'Frontend Framework', 'Database', 'Authentication')."),
    name: z.string().describe("The name of the suggested technology (e.g., 'Next.js', 'PostgreSQL', 'Firebase Authentication')."),
    reason: z.string().describe("A brief reason why this technology is a good fit for the given features."),
});

const SuggestTechStackOutputSchema = z.object({
  stack: z
    .array(TechSuggestionSchema)
    .describe('A list of technology suggestions.'),
});

export type SuggestTechStackOutput = z.infer<typeof SuggestTechStackOutputSchema>;
export type TechSuggestion = z.infer<typeof TechSuggestionSchema>;


export async function suggestTechStack(input: SuggestTechStackInput): Promise<SuggestTechStackOutput> {
  return suggestTechStackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTechStackPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: SuggestTechStackInputSchema},
  output: {schema: SuggestTechStackOutputSchema},
  prompt: `You are an expert Solutions Architect who recommends technology stacks for new applications.
Based on the provided list of application features, suggest a relevant technology stack.

Always include suggestions for the following categories:
- Frontend Framework (Default to Next.js)
- Styling (Default to Tailwind CSS & ShadCN/UI)
- Backend
- Database

If features suggest the need for other categories like 'Real-time Communication', 'Authentication', or 'Payments', add suggestions for those as well.
For each suggestion, provide a brief, clear reason why it is recommended based on the features.

**Key Features:**
{{#each features}}
- {{{this}}}
{{/each}}
`,
});

const suggestTechStackFlow = ai.defineFlow(
  {
    name: 'suggestTechStackFlow',
    inputSchema: SuggestTechStackInputSchema,
    outputSchema: SuggestTechStackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
