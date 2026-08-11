import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

import {
  getMcpTools,
  callMcpTool,
} from '../mcp/client.js';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function chat(message) {
  // Get tools exposed by our MCP server
  const mcpTools = await getMcpTools();

  // Convert MCP tool definitions into Gemini function declarations
  const geminiTools = mcpTools.map((tool) => ({
    type: 'function',
    name: tool.name,
    description: tool.description,
    parameters: tool.inputSchema,
  }));

  // First interaction
  const interaction = await ai.interactions.create({
    model: 'gemini-3.6-flash',
    input: message,
    tools: geminiTools,
  });

  // Check whether Gemini wants to call a tool
  const toolCall = interaction.steps.find(
    (step) => step.type === 'function_call'
  );

  // Gemini didn't call a tool
  if (!toolCall) {
    return interaction.output_text;
  }

  console.log(
    `🤖 Gemini wants to call: ${toolCall.name}`,
    toolCall.arguments
  );

  // Execute the requested MCP tool
  const toolResult = await callMcpTool(
    toolCall.name,
    toolCall.arguments
  );

  console.log('🔧 MCP tool result:', toolResult);

  // Send the MCP result back to Gemini
  const finalInteraction = await ai.interactions.create({
    model: 'gemini-3.6-flash',

    previous_interaction_id: interaction.id,

    tools: geminiTools,

    input: [
      {
        type: 'function_result',
        name: toolCall.name,
        call_id: toolCall.id,
        result: [
          {
            type: 'text',
            text: JSON.stringify(toolResult),
          },
        ],
      },
    ],
  });

  return finalInteraction.output_text;
}