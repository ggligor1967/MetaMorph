'use server';

import { generateText } from '@/ai/ollama/client';
import { z } from 'zod';

const GenerateArchitectureDiagramInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
});
export type GenerateArchitectureDiagramInput = z.infer<typeof GenerateArchitectureDiagramInputSchema>;

const GenerateArchitectureDiagramOutputSchema = z.object({
  mermaidDefinition: z.string().describe('A valid Mermaid diagram definition string.'),
});
export type GenerateArchitectureDiagramOutput = z.infer<typeof GenerateArchitectureDiagramOutputSchema>;

export async function generateArchitectureDiagram(input: GenerateArchitectureDiagramInput): Promise<GenerateArchitectureDiagramOutput> {
  const text = await generateText(`Generate a Mermaid flowchart diagram for an application with these features:
${input.features.map(f => `- ${f}`).join('\n')}

Use "graph LR" or "graph TD" syntax. Show the main user, the app system, and any external services.
Keep it simple: 4-8 nodes maximum. Return ONLY the raw Mermaid syntax, no markdown fences, no explanation.`);

  return { mermaidDefinition: extractMermaid(text) };
}

function extractMermaid(raw: string): string {
  const fenced = raw.match(/```(?:mermaid)?\s*([\s\S]+?)```/);
  if (fenced) return fenced[1].trim();
  const lines = raw.trim().split('\n');
  const start = lines.findIndex(l => /^(graph|flowchart|sequenceDiagram|classDiagram)/i.test(l.trim()));
  if (start >= 0) return lines.slice(start).join('\n').trim();
  return raw.trim();
}
