/**
 * Message Service
 * Business logic for message operations
 */

import { prisma } from '../prisma';
import { MessageChannel, MessageDirection, MessageStatus } from '@prisma/client';

export interface CreateMessageOptions {
  body: string;
  subject?: string;
  mediaUrls?: string[];
  channel: MessageChannel;
  direction: MessageDirection;
  status: MessageStatus;
  fromNumber?: string;
  toNumber?: string;
  contactId: string;
  senderId?: string;
  threadId?: string;
  externalId?: string;
}

/**
 * Create a new message record
 */
export async function createMessage(options: CreateMessageOptions) {
  return await prisma.message.create({
    data: {
      body: options.body,
      subject: options.subject,
      mediaUrls: options.mediaUrls || [],
      channel: options.channel,
      direction: options.direction,
      status: options.status,
      fromNumber: options.fromNumber,
      toNumber: options.toNumber,
      contactId: options.contactId,
      senderId: options.senderId,
      threadId: options.threadId || `${options.contactId}-${options.channel}`,
      externalId: options.externalId,
    },
  });
}

/**
 * Get messages for a contact
 */
export async function getContactMessages(contactId: string, channel?: MessageChannel) {
  const where: any = { contactId };
  if (channel) {
    where.channel = channel;
  }

  return await prisma.message.findMany({
    where,
    include: {
      sender: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
}

/**
 * Get messages by thread
 */
export async function getThreadMessages(threadId: string) {
  return await prisma.message.findMany({
    where: { threadId },
    include: {
      sender: {
        select: { id: true, name: true, email: true, avatar: true },
      },
      contact: {
        select: { id: true, name: true, email: true, phone: true, avatar: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
}

/**
 * Update message status
 */
export async function updateMessageStatus(
  messageId: string,
  status: MessageStatus,
  errorCode?: string,
  errorMessage?: string
) {
  return await prisma.message.update({
    where: { id: messageId },
    data: {
      status,
      errorCode,
      errorMessage,
      deliveredAt: status === 'DELIVERED' ? new Date() : undefined,
      readAt: status === 'READ' ? new Date() : undefined,
    },
  });
}

/**
 * Get unread message count
 */
export async function getUnreadCount() {
  return await prisma.message.count({
    where: {
      direction: 'INBOUND',
      readAt: null,
    },
  });
}

/**
 * Mark messages as read
 */
export async function markMessagesAsRead(messageIds: string[]) {
  return await prisma.message.updateMany({
    where: {
      id: { in: messageIds },
    },
    data: {
      status: 'READ',
      readAt: new Date(),
    },
  });
}

/**
 * Search messages
 */
export async function searchMessages(query: string, limit = 20) {
  return await prisma.message.findMany({
    where: {
      body: {
        contains: query,
        mode: 'insensitive',
      },
    },
    include: {
      contact: {
        select: { id: true, name: true, email: true, phone: true },
      },
      sender: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}
