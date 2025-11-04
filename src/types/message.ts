/**
 * Message Type Definitions
 */

export type MessageChannel = 'SMS' | 'WHATSAPP' | 'EMAIL' | 'TWITTER' | 'FACEBOOK' | 'VOICE';
export type MessageDirection = 'INBOUND' | 'OUTBOUND';
export type MessageStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'QUEUED';

export interface Message {
  id: string;
  body: string;
  subject?: string;
  mediaUrls: string[];
  channel: MessageChannel;
  direction: MessageDirection;
  status: MessageStatus;
  fromNumber?: string;
  toNumber?: string;
  contactId: string;
  senderId?: string;
  teamId: string;
  threadId?: string;
  externalId?: string;
  errorCode?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations (optional)
  contact?: Contact;
  sender?: User;
}

export interface MessageThread {
  contactId: string;
  contactName: string;
  contactAvatar?: string;
  lastMessage: Message;
  unreadCount: number;
  messages: Message[];
  channels: MessageChannel[];
}

export interface Contact {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  twitterHandle?: string;
  facebookId?: string;
  avatar?: string;
  tags: string[];
  status: 'ACTIVE' | 'ARCHIVED' | 'BLOCKED';
  lastContactedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role: 'ADMIN' | 'EDITOR' | 'VIEWER';
  teamId?: string;
}
