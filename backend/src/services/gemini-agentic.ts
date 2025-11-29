/**
 * Gemini Agentic AI Service - With Function Calling
 * Enables autonomous agent actions using Gemini's function calling capability
 */

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

function getApiKey(): string {
  return process.env.GEMINI_API_KEY || '';
}

export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface ToolCall {
  name: string;
  args: Record<string, any>;
}

export interface AgenticResponse {
  text?: string;
  toolCalls?: ToolCall[];
  finishReason: string;
}

/**
 * Call Gemini with function calling tools
 * Gemini can decide to call functions autonomously
 */
export async function callGeminiWithTools(
  prompt: string,
  tools: Tool[],
  maxTokens: number = 2048
): Promise<AgenticResponse> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.error('❌ Gemini API key not configured');
    throw new Error('Gemini API key not configured');
  }

  try {
    // Format tools for Gemini API
    const functionDeclarations = tools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    }));

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        tools: [
          {
            functionDeclarations,
          }
        ],
        generationConfig: {
          temperature: 0.3, // Lower temperature for more deterministic agent actions
          topK: 40,
          topP: 0.95,
          maxOutputTokens: maxTokens,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Gemini API Error:', response.status, errorText);
      throw new Error(`Gemini API failed: ${response.status}`);
    }

    const data: any = await response.json();
    const candidate = data.candidates?.[0];
    
    if (!candidate) {
      throw new Error('No candidate response from Gemini');
    }

    const parts = candidate.content?.parts || [];
    const toolCalls: ToolCall[] = [];
    let text = '';

    // Extract function calls and text from response
    for (const part of parts) {
      if (part.functionCall) {
        toolCalls.push({
          name: part.functionCall.name,
          args: part.functionCall.args || {},
        });
      }
      if (part.text) {
        text += part.text;
      }
    }

    console.log(`✅ Gemini Agentic Response: ${toolCalls.length} tool calls, ${text.length} chars text`);

    return {
      text: text || undefined,
      toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
      finishReason: candidate.finishReason || 'STOP',
    };
  } catch (error) {
    console.error('❌ Gemini Agentic Error:', error);
    throw error;
  }
}

/**
 * Continue conversation with tool results
 * Used for multi-turn agent conversations
 */
export async function continueWithToolResults(
  prompt: string,
  tools: Tool[],
  toolCalls: ToolCall[],
  toolResults: Array<{ name: string; response: any }>
): Promise<AgenticResponse> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error('Gemini API key not configured');
  }

  const functionDeclarations = tools.map(tool => ({
    name: tool.name,
    description: tool.description,
    parameters: tool.parameters,
  }));

  // Build conversation history
  const contents = [
    {
      role: 'user',
      parts: [{ text: prompt }]
    },
    {
      role: 'model',
      parts: toolCalls.map(tc => ({
        functionCall: {
          name: tc.name,
          args: tc.args,
        }
      }))
    },
    {
      role: 'user',
      parts: toolResults.map(tr => ({
        functionResponse: {
          name: tr.name,
          response: tr.response,
        }
      }))
    }
  ];

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents,
      tools: [{ functionDeclarations }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API failed: ${response.status}`);
  }

  const data: any = await response.json();
  const candidate = data.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  
  let text = '';
  for (const part of parts) {
    if (part.text) {
      text += part.text;
    }
  }

  return {
    text: text || undefined,
    finishReason: candidate?.finishReason || 'STOP',
  };
}

/**
 * Simple text generation without tools (backward compatible)
 */
export async function generateText(prompt: string, maxTokens: number = 1024): Promise<string> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    return 'Unable to generate insight at this time.';
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: maxTokens,
      },
    }),
  });

  if (!response.ok) {
    return 'Unable to generate insight at this time.';
  }

  const data: any = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
}
