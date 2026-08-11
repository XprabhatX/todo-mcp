import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({
  name: 'todo-chat-client',
  version: '1.0.0',
});

const transport = new StdioClientTransport({
  command: 'node',
  args: ['src/mcp/server.js'],
});

await client.connect(transport);

console.error('🔌 MCP client connected');

export async function getMcpTools() {
  const result = await client.listTools();

  return result.tools;
}

export async function callMcpTool(name, args) {
  return await client.callTool({
    name,
    arguments: args,
  });
}