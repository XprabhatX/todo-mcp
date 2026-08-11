import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import todoRoutes from './routes/todo.routes.js';
import chatRoutes from './routes/chat.routes.js';
import cors from 'cors'

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

function getClientIp(req) {
    const xForwardedFor = req.headers['x-forwarded-for'];
    
    if (xForwardedFor) {
        return xForwardedFor.split(',')[0].trim();
    }
    
    let ip = req.socket.remoteAddress;
    
    if (ip.includes('::ffff:')) {
        ip = ip.split(':').pop();
    }
    
    return ip;
}

app.use(cors())
app.use(express.json())

app.get('/status', (req, res) => {
    const ip = getClientIp(req);
    
    console.log(`ip: ${ip} reached status`);
    
    res.json({ status: 'healthy' });
});

app.use('/api/chat', chatRoutes);

app.use('/api/todos', todoRoutes);

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('🍃 MongoDB connected');

    app.listen(PORT, () => {
      console.log(`🍵 server running on http://localhost:${PORT}`);
      console.log(`🟢 application started successfully`);
    });
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

startServer();