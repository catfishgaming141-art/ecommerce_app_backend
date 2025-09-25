import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import orderRoutes from './routes/orders';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Existing routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 4000;

// Create HTTP server based on Express app
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: { origin: "*" } // allow connections from any origin (adjust kung gusto mo specific IP)
});

io.on('connection', (socket) => {
  console.log('Client connected via Socket.IO:', socket.id);

  // Example: listen for events from client
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });

  // Example: emit event to client
  // socket.emit('message', 'Hello from server!');
});

// Start server (use `server` instead of `app`)
server.listen(PORT, () => console.log(`Backend + Socket.IO running on http://localhost:${PORT}`));
