'use server';

/**
 * @fileOverview Generates user stories based on a list of application features.
 *
 * - generateUserStories - A function that handles the generation of user stories.
 * - GenerateUserStoriesInput - The input type for the generateUserStories function.
 * - GenerateUserStoriesOutput - The return type for the generateUserStories function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const GenerateUserStoriesInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
});
export type GenerateUserStoriesInput = z.infer<typeof GenerateUserStoriesInputSchema>;

const UserStorySchema = z.object({
    role: z.string().describe("The user role, e.g., 'As a User'"),
    goal: z.string().describe("The goal of the user, e.g., 'I want to register'"),
    reason: z.string().describe("The reason for the goal, e.g., 'so that I can access my account'"),
});

const GenerateUserStoriesOutputSchema = z.object({
  userStories: z
    .array(UserStorySchema)
    .describe('A list of user stories generated from the features.'),
});
export type GenerateUserStoriesOutput = z.infer<typeof GenerateUserStoriesOutputSchema>;
export type UserStory = z.infer<typeof UserStorySchema>;


export async function generateUserStories(input: GenerateUserStoriesInput): Promise<GenerateUserStoriesOutput> {
  return generateUserStoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateUserStoriesPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: GenerateUserStoriesInputSchema},
  output: {schema: GenerateUserStoriesOutputSchema},
  prompt: `You are an expert Product Manager who creates clear and concise user stories in the "As a [role], I want to [goal], so that [reason]" format.

Based on the following list of application features, generate a set of relevant user stories. Each story should directly correspond to one or more of the provided features.

**Key Features:**
{{#each features}}
- {{{this}}}
{{/each}}
`,
});

const generateUserStoriesFlow = ai.defineFlow(
  {
    name: 'generateUserStoriesFlow',
    inputSchema: GenerateUserStoriesInputSchema,
    outputSchema: GenerateUserStoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
