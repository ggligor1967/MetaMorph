'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const GenerateUserStoriesInputSchema = z.object({
  features: z.array(z.string().min(1).max(200)).min(1).max(25).describe('A list of key features for the application.'),
});
export type GenerateUserStoriesInput = z.infer<typeof GenerateUserStoriesInputSchema>;

const UserStorySchema = z.object({
  role: z.string().min(1).max(160).describe("The user role, e.g., 'As a User'"),
  goal: z.string().min(1).max(300).describe("The goal of the user, e.g., 'I want to register'"),
  reason: z.string().min(1).max(300).describe("The reason for the goal, e.g., 'so that I can access my account'"),
});

const GenerateUserStoriesOutputSchema = z.object({
  userStories: z.array(UserStorySchema).min(1).max(25).describe('A list of user stories generated from the features.'),
});
export type GenerateUserStoriesOutput = z.infer<typeof GenerateUserStoriesOutputSchema>;
export type UserStory = z.infer<typeof UserStorySchema>;

export async function generateUserStories(input: GenerateUserStoriesInput): Promise<GenerateUserStoriesOutput> {
  return generateObject(GenerateUserStoriesOutputSchema, `You are an expert Product Manager who creates clear and concise user stories in the "As a [role], I want to [goal], so that [reason]" format.

Based on the following list of application features, generate a set of relevant user stories. Each story should directly correspond to one or more of the provided features.

Key Features:
${input.features.map(f => `- ${f}`).join('\n')}`);
}
