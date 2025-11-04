/**
 * WebSocket Context Provider
 * Provides real-time collaboration features
 */

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface User {
  userId: string;
  userName: string;
  socketId: string;
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  activeUsers: User[];
  editingUser: { userId: string; userName: string } | null;
  typingUsers: Set<string>;
  joinContact: (contactId: string, userId: string, userName: string) => void;
  leaveContact: (contactId: string, userId: string) => void;
  startEditing: (contactId: string, userId: string, userName: string) => void;
  stopEditing: (contactId: string, userId: string, userName: string) => void;
  sendNoteChange: (contactId: string, userId: string, userName: string, content: string) => void;
  notifyNoteAdded: (contactId: string, note: any) => void;
  notifyMessageReceived: (contactId: string, message: any) => void;
  startTyping: (contactId: string, userId: string, userName: string) => void;
  stopTyping: (contactId: string, userId: string) => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  activeUsers: [],
  editingUser: null,
  typingUsers: new Set(),
  joinContact: () => {},
  leaveContact: () => {},
  startEditing: () => {},
  stopEditing: () => {},
  sendNoteChange: () => {},
  notifyNoteAdded: () => {},
  notifyMessageReceived: () => {},
  startTyping: () => {},
  stopTyping: () => {},
});

export function useSocket() {
  return useContext(SocketContext);
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeUsers, setActiveUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<{ userId: string; userName: string } | null>(null);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Initialize socket connection
    const socketInstance = io(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000', {
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      console.log('✅ WebSocket connected');
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('❌ WebSocket disconnected');
      setIsConnected(false);
    });

    // Listen for active users updates
    socketInstance.on('users-updated', (users: User[]) => {
      setActiveUsers(users);
    });

    // Listen for editing events
    socketInstance.on('user-editing', ({ userId, userName, action }) => {
      if (action === 'start') {
        setEditingUser({ userId, userName });
      } else {
        setEditingUser(null);
      }
    });

    // Listen for typing events
    socketInstance.on('user-typing', ({ userId, userName, isTyping }) => {
      setTypingUsers((prev) => {
        const newSet = new Set(prev);
        if (isTyping) {
          newSet.add(userName);
        } else {
          newSet.delete(userName);
        }
        return newSet;
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinContact = (contactId: string, userId: string, userName: string) => {
    socket?.emit('join-contact', { contactId, userId, userName });
  };

  const leaveContact = (contactId: string, userId: string) => {
    socket?.emit('leave-contact', { contactId, userId });
  };

  const startEditing = (contactId: string, userId: string, userName: string) => {
    socket?.emit('note-editing-start', { contactId, userId, userName });
  };

  const stopEditing = (contactId: string, userId: string, userName: string) => {
    socket?.emit('note-editing-stop', { contactId, userId, userName });
  };

  const sendNoteChange = (contactId: string, userId: string, userName: string, content: string) => {
    socket?.emit('note-content-change', { contactId, userId, userName, content });
  };

  const notifyNoteAdded = (contactId: string, note: any) => {
    socket?.emit('note-added', { contactId, note });
  };

  const notifyMessageReceived = (contactId: string, message: any) => {
    socket?.emit('message-received', { contactId, message });
  };

  const startTyping = (contactId: string, userId: string, userName: string) => {
    socket?.emit('typing-start', { contactId, userId, userName });
  };

  const stopTyping = (contactId: string, userId: string) => {
    socket?.emit('typing-stop', { contactId, userId });
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        activeUsers,
        editingUser,
        typingUsers,
        joinContact,
        leaveContact,
        startEditing,
        stopEditing,
        sendNoteChange,
        notifyNoteAdded,
        notifyMessageReceived,
        startTyping,
        stopTyping,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
