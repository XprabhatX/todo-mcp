import express from 'express';
import { getTodos } from '../services/todo.service.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const todos = await getTodos();

    res.json(todos);
  } catch (error) {
    console.error('Failed to fetch todos:', error);

    res.status(500).json({
      error: 'Failed to fetch todos',
    });
  }
});

export default router;