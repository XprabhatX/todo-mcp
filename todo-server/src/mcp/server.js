import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';

import { registerTodoTools } from './todo.tools.js';

dotenv.config();

const server = new McpServer({
  name: 'todo-mcp-server',
  version: '1.0.0',
});

registerTodoTools(server);

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.error('🍃 MCP MongoDB connected');

    serveStdio(() => server);

    console.error('🔌 Todo MCP server started');
  } catch (error) {
    console.error('❌ MCP server failed to start:', error);
    process.exit(1);
  }
}

start();