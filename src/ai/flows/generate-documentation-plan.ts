'use server';

/**
 * @fileOverview Generates a documentation plan for an application.
 *
 * - generateDocumentationPlan - A function that handles the documentation plan generation.
 * - GenerateDocumentationPlanInput - The input type for the generateDocumentationPlan function.
 * - GenerateDocumentationPlanOutput - The return type for the generateDocumentationPlan function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const SectionSchema = z.object({
  title: z.string().describe("The title of the documentation section."),
  content: z.string().describe("A summary of what this section should contain."),
});

const GenerateDocumentationPlanInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
  userStories: z.array(z.object({
    role: z.string(),
    goal: z.string(),
    reason: z.string(),
  })).describe('A list of user stories for the application.'),
});
export type GenerateDocumentationPlanInput = z.infer<typeof GenerateDocumentationPlanInputSchema>;

const GenerateDocumentationPlanOutputSchema = z.object({
  overview: z.string().describe("A high-level overview of the application's purpose for the documentation."),
  architectureDiagrams: z.array(z.string()).describe("A list of recommended architecture diagrams (e.g., C4 model, sequence diagrams)."),
  userFlowsToDocument: z.array(z.string()).describe("A list of key user flows that need to be documented, derived from user stories."),
  apiEndpoints: z.array(z.string()).describe("A list of suggested API endpoints to document for an API playground."),
  tutorialIdeas: z.array(z.string()).describe("A list of ideas for short video tutorials."),
  exportFormats: z.array(SectionSchema).describe("Recommendations on how to structure content for different export formats like GitHub Wiki or a documentation site.")
});
export type GenerateDocumentationPlanOutput = z.infer<typeof GenerateDocumentationPlanOutputSchema>;

export async function generateDocumentationPlan(input: GenerateDocumentationPlanInput): Promise<GenerateDocumentationPlanOutput> {
  return generateDocumentationPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDocumentationPlanPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: GenerateDocumentationPlanInputSchema},
  output: {schema: GenerateDocumentationPlanOutputSchema},
  prompt: `You are a technical writer and solutions architect tasked with creating a comprehensive documentation plan for a new application.

Based on the provided application features and user stories, generate a plan that covers the following:
1.  **Overview**: A brief, high-level summary of the application.
2.  **Architecture Diagrams**: Suggest key diagrams to create (e.g., "System Context Diagram," "User Authentication Sequence Diagram").
3.  **User Flows**: Identify the most important user flows to document based on the user stories.
4.  **API Endpoints**: Propose a list of essential API endpoints that would be needed for an API playground.
5.  **Video Tutorials**: Suggest topics for short, automated video tutorials.
6.  **Export Formats**: Give brief recommendations for structuring content for different formats (like a GitHub Wiki vs. a static site).

**Application Features:**
{{#each features}}
- {{{this}}}
{{/each}}

**User Stories:**
{{#each userStories}}
- As a {{this.role}}, I want to {{this.goal}}, so that {{this.reason}}.
{{/each}}
`,
});

const generateDocumentationPlanFlow = ai.defineFlow(
  {
    name: 'generateDocumentationPlanFlow',
    inputSchema: GenerateDocumentationPlanInputSchema,
    outputSchema: GenerateDocumentationPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
