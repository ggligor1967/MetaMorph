
'use server';

/**
 * @fileOverview Generates a conceptual architecture diagram image.
 *
 * - generateArchitectureDiagram - A function that handles the diagram generation.
 * - GenerateArchitectureDiagramInput - The input type for the function.
 * - GenerateArchitectureDiagramOutput - The return type for the function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const GenerateArchitectureDiagramInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
});
export type GenerateArchitectureDiagramInput = z.infer<typeof GenerateArchitectureDiagramInputSchema>;

const GenerateArchitectureDiagramOutputSchema = z.object({
  diagramUrl: z.string().describe("A data URI of the generated diagram image. Expected format: 'data:image/png;base64,<encoded_data>'."),
});
export type GenerateArchitectureDiagramOutput = z.infer<typeof GenerateArchitectureDiagramOutputSchema>;


export async function generateArchitectureDiagram(input: GenerateArchitectureDiagramInput): Promise<GenerateArchitectureDiagramOutput> {
  return generateArchitectureDiagramFlow(input);
}

const generateArchitectureDiagramFlow = ai.defineFlow(
  {
    name: 'generateArchitectureDiagramFlow',
    inputSchema: GenerateArchitectureDiagramInputSchema,
    outputSchema: GenerateArchitectureDiagramOutputSchema,
  },
  async ({ features }) => {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-1.5-flash'),
      prompt: `Generate ONLY a conceptual C4 model context diagram for an application with the following features: ${features.join(', ')}.

      The diagram should be clean, modern, and easy to understand. It should show the main user roles, the application itself (as a single system), and the primary external systems it interacts with. Use clear labels and a professional style suitable for technical documentation. The background should be a light gray, and the components should use a simple color palette with shades of blue and purple. Do not include any text that is not part of the diagram itself.`,
    });

    if (!media || !media.url) {
      throw new Error('Image generation failed to produce a result.');
    }
    
    return {
      diagramUrl: media.url,
    };
  }
);
