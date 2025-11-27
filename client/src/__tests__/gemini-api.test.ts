import { describe, it, expect, beforeAll } from 'vitest';

describe('Gemini API Integration', () => {
  let apiKey: string;

  beforeAll(() => {
    apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('VITE_GEMINI_API_KEY is not set');
    }
  });

  it('should validate Gemini API key by making a test request', async () => {
    const prompt = 'Responda com uma palavra: teste';
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    expect(response.ok).toBe(true);
    const data = await response.json();
    expect(data.candidates).toBeDefined();
    expect(data.candidates.length).toBeGreaterThan(0);
    expect(data.candidates[0].content).toBeDefined();
  });
});
