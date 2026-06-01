import OpenAI from 'openai';
import { z } from 'zod';

const baseURL = (process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434/api')
  .replace(/\/api\/?$/, '/v1');

const model = process.env.OLLAMA_MODEL ?? 'deepseek-v4-flash:cloud';

const client = new OpenAI({ baseURL, apiKey: 'ollama' });

export async function generateObject<T>(schema: z.ZodType<T>, prompt: string): Promise<T> {
  const res = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: 'Respond with valid JSON only. No markdown, no explanation.' },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
  });
  const text = res.choices[0]?.message?.content ?? '{}';
  return schema.parse(JSON.parse(text));
}

export async function generateText(prompt: string): Promise<string> {
  const res = await client.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
  });
  return res.choices[0]?.message?.content ?? '';
}
