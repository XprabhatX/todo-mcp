import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

import {
  getMcpTools,
  callMcpTool,
} from '../mcp/client.js';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY2,
});

const model = 'gemma-4-26b-a4b-it'
const system_instruction = 'if tool call required respond: {type: "tool", toolName: tool_name_from_list, toolArguments: tool_arguments, message: tell_user_what_you_are_doing}, if the convo can be concluded respond: {type: "end", message: actualResponse}", message limit 2 sentence. you are restricted to only output json, nothing else';
const maxCycles = 5


let interactionId = '';

async function callModel(input) {
  if (interactionId) {
    return await ai.interactions.create({
      model, input, previous_interaction_id: interactionId, system_instruction
    })
  }
  else {
    return await ai.interactions.create({
      model, input, system_instruction
    })
  }
}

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

  // First interaction with tool setup
  console.log('-------------first interaction-------------');

  const firstMessage = `message: ${message}, tools: ${JSON.stringify(geminiTools)}`;
  console.log(`first message: ${firstMessage}`);
  
  let interaction = await callModel(firstMessage);
  console.log(`model output: ${interaction.output_text}`);
  interactionId = interaction.id;
  
  let output = '';
  try {
    output = JSON.parse(interaction.output_text);
  }
  catch {
    try {
      interaction = await callModel(`answer in defined JSON only, facing parsing errors`)
      interactionId = interaction.id
      output = JSON.parse(interaction.output_text);
    }
    catch {
      return `model ${model} is hallucinating`;
    }
  }
  console.log('output parsed to JSON');
  console.log('-------------first interaction ended-------------');


  
  let cycle = 1
  while (output.type === 'tool' && cycle <= maxCycles) {
    console.log(`-------------STARTING cycle #0${cycle}-------------`);
    // Execute the requested MCP tool
    const toolResult = await callMcpTool(output.toolName, output.toolArguments);
    
    // Append the result of tool
    const newMessage = `response from tool: ${JSON.stringify(toolResult)}`;
    console.log(`new message: ${newMessage}`);
    
    // Call model again
    interaction = await callModel(newMessage);
    console.log(`model output: ${interaction.output_text}`);
    interactionId = interaction.id;
    try {
      output = JSON.parse(interaction.output_text);
      console.log('output parsed to JSON');
      console.log(`-------------ENDING cycle #0${cycle}-------------`);
      cycle += 1;
    } catch {
      console.log('JSON parsing failed');
      return "model is hallucinating to produce JSON";
    }
  }
  console.log('out of agent loop');

  if (cycle > maxCycles) return "max mcp interaction limit exceeded";

  return output.message;
}