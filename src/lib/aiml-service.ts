interface AIMLResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
}

export class AIMLService {
  static getApiKey(): string | null {
    // Try to get API key from environment variables first
    return import.meta.env.VITE_AIML_API_KEY || null;
  }

  static async generateSmartContract(
    description: string, 
    contractType: string,
    examples: string[] = []
  ): Promise<{ success: boolean; code?: string; error?: string }> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return { success: false, error: 'AIML API key not found. Please set your API key first.' };
    }

    try {
      const examplesContext = examples.length > 0 
        ? `\n\nHere are some example smart contracts for reference:\n${examples.join('\n\n---\n\n')}`
        : '';

      const prompt = `Generate a complete Solidity smart contract based on the following requirements:

Contract Type: ${contractType}
Description: ${description}

Requirements:
- Use Solidity version 0.8.0 or higher
- Include proper error handling and security measures
- Add concise, clear comments explaining functionality
- Make it deployable on Somnia blockchain
- Follow best practices for smart contract development
- Include events for important state changes
${examplesContext}

Provide only the complete Solidity code without markdown formatting, explanatory text, or header tags (no ## symbols). Keep responses concise and to the point.`;

      const response = await fetch('https://api.aimlapi.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: 'You are a senior Solidity smart contract developer. Generate secure, well-documented smart contracts that follow best practices. Always provide concise, clean code without markdown headers or extra explanatory text.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.2,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        return { 
          success: false, 
          error: `AIML API error: ${response.status} - ${errorData}` 
        };
      }

      const data: AIMLResponse = await response.json();
      const generatedCode = data.choices[0]?.message?.content;

      if (!generatedCode) {
        return { 
          success: false, 
          error: 'No code generated from AIML API' 
        };
      }

      return { 
        success: true, 
        code: generatedCode.trim() 
      };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate contract' 
      };
    }
  }

  static async testApiKey(apiKey: string): Promise<boolean> {
    try {
      const response = await fetch('https://api.aimlapi.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'user',
              content: 'Hello'
            }
          ],
          max_tokens: 10,
        }),
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}