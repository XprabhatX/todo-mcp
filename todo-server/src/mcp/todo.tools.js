import * as z from 'zod/v4';
import {
  getTodos,
  createTodo,
  updateTodo,
  completeTodo,
  deleteTodo,
} from '../services/todo.service.js';

export function registerTodoTools(server) {

  server.registerTool(
    'list_todos',
    {
      title: 'List Todo',
      description: 'List all todos latest to oldest.',
      inputSchema: z.object({}).describe('No Arguments Required')
    },
    async () => {
      const allTodos = await getTodos();

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(allTodos)
          }
        ]
      };
    }
  )

  server.registerTool(
    'create_todo',
    {
      title: 'Create Todo',
      description: 'Create a new todo item.',
      inputSchema: z.object({
        title: z.string().min(1).describe('The title of the todo'),
        description: z
          .string()
          .optional()
          .describe('Optional description of the todo'),
      }),
    },
    async ({ title, description }) => {
      const todo = await createTodo(title, description);

      return {
        content: [
          {
            type: 'text',
            text: `Created todo "${todo.title}" with id ${todo._id}.`,
          },
        ],
      };
    }
  );

  server.registerTool(
    'update_todo',
    {
      title: 'Update Todo',
      description: 'Update the title or description of an existing todo.',
      inputSchema: z.object({
        id: z.string().describe('The MongoDB id of the todo'),
        title: z.string().min(1).optional().describe('New todo title'),
        description: z.string().optional().describe('New todo description'),
      }),
    },
    async ({ id, title, description }) => {
      const todo = await updateTodo(id, {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
      });

      if (!todo) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Todo with id ${id} was not found.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: `Updated todo "${todo.title}".`,
          },
        ],
      };
    }
  );

  server.registerTool(
    'complete_todo',
    {
      title: 'Complete Todo',
      description: 'Mark an existing todo as completed.',
      inputSchema: z.object({
        id: z.string().describe('The MongoDB id of the todo'),
      }),
    },
    async ({ id }) => {
      const todo = await completeTodo(id);

      if (!todo) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Todo with id ${id} was not found.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: `Completed todo "${todo.title}".`,
          },
        ],
      };
    }
  );

  server.registerTool(
    'delete_todo',
    {
      title: 'Delete Todo',
      description: 'Permanently delete an existing todo.',
      inputSchema: z.object({
        id: z.string().describe('The MongoDB id of the todo'),
      }),
    },
    async ({ id }) => {
      const todo = await deleteTodo(id);

      if (!todo) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Todo with id ${id} was not found.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: `Deleted todo "${todo.title}".`,
          },
        ],
      };
    }
  );
}