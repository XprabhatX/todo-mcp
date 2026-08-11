import express from 'express';
import { chat } from '../chat/chat.service.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: 'Message is required',
      });
    }

    const response = await chat(message);

    res.json({
      response,
    });
  } catch (error) {
    console.error('Chat error:', error);

    res.status(500).json({
      error: 'Failed to process chat',
    });
  }
});

export default router;