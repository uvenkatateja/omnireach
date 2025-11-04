/**
 * WebSocket Server for Real-time Collaboration
 * Handles presence, live editing, and @mentions
 */

const { createServer } = require('http');
const { Server } = require('socket.io');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);
  
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  // Make io globally available for webhooks
  global.io = io;

  // Store active users per contact/room
  const activeUsers = new Map(); // roomId -> Set of users
  const userSockets = new Map(); // userId -> socketId

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    // Join a contact room
    socket.on('join-contact', ({ contactId, userId, userName }) => {
      const roomId = `contact-${contactId}`;
      socket.join(roomId);
      
      // Store user info
      socket.userId = userId;
      socket.userName = userName;
      socket.currentRoom = roomId;
      userSockets.set(userId, socket.id);

      // Add to active users
      if (!activeUsers.has(roomId)) {
        activeUsers.set(roomId, new Set());
      }
      activeUsers.get(roomId).add({ userId, userName, socketId: socket.id });

      // Notify others in the room
      const users = Array.from(activeUsers.get(roomId));
      io.to(roomId).emit('users-updated', users);

      console.log(`👤 ${userName} joined ${roomId}`);
    });

    // Leave a contact room
    socket.on('leave-contact', ({ contactId, userId }) => {
      const roomId = `contact-${contactId}`;
      socket.leave(roomId);

      // Remove from active users
      if (activeUsers.has(roomId)) {
        const users = activeUsers.get(roomId);
        const updatedUsers = Array.from(users).filter(u => u.userId !== userId);
        activeUsers.set(roomId, new Set(updatedUsers));

        // Notify others
        io.to(roomId).emit('users-updated', updatedUsers);
      }

      console.log(`👋 User left ${roomId}`);
    });

    // Note editing started
    socket.on('note-editing-start', ({ contactId, userId, userName }) => {
      const roomId = `contact-${contactId}`;
      socket.to(roomId).emit('user-editing', {
        userId,
        userName,
        action: 'start',
      });
      console.log(`✏️ ${userName} started editing in ${roomId}`);
    });

    // Note editing stopped
    socket.on('note-editing-stop', ({ contactId, userId, userName }) => {
      const roomId = `contact-${contactId}`;
      socket.to(roomId).emit('user-editing', {
        userId,
        userName,
        action: 'stop',
      });
      console.log(`✅ ${userName} stopped editing in ${roomId}`);
    });

    // Note content changed (for live preview)
    socket.on('note-content-change', ({ contactId, userId, userName, content }) => {
      const roomId = `contact-${contactId}`;
      socket.to(roomId).emit('note-preview', {
        userId,
        userName,
        content,
      });
    });

    // New note added
    socket.on('note-added', ({ contactId, note }) => {
      const roomId = `contact-${contactId}`;
      io.to(roomId).emit('new-note', note);
      console.log(`📝 New note added in ${roomId}`);
    });

    // New message received
    socket.on('message-received', ({ contactId, message }) => {
      const roomId = `contact-${contactId}`;
      io.to(roomId).emit('new-message', message);
      console.log(`💬 New message in ${roomId}`);
    });

    // Typing indicator
    socket.on('typing-start', ({ contactId, userId, userName }) => {
      const roomId = `contact-${contactId}`;
      socket.to(roomId).emit('user-typing', {
        userId,
        userName,
        isTyping: true,
      });
    });

    socket.on('typing-stop', ({ contactId, userId }) => {
      const roomId = `contact-${contactId}`;
      socket.to(roomId).emit('user-typing', {
        userId,
        isTyping: false,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id);

      // Remove from all rooms
      if (socket.currentRoom && socket.userId) {
        const roomId = socket.currentRoom;
        if (activeUsers.has(roomId)) {
          const users = activeUsers.get(roomId);
          const updatedUsers = Array.from(users).filter(u => u.socketId !== socket.id);
          activeUsers.set(roomId, new Set(updatedUsers));

          // Notify others
          io.to(roomId).emit('users-updated', updatedUsers);
        }
      }

      userSockets.delete(socket.userId);
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
      console.log('> WebSocket server running');
    });
});
