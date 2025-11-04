/**
 * Contact Service
 * Business logic for contact management
 */

import { prisma } from '../prisma';
import { ContactStatus } from '@prisma/client';

export interface CreateContactOptions {
  name?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  twitterHandle?: string;
  facebookId?: string;
  tags?: string[];
  customFields?: Record<string, any>;
}

/**
 * Create a new contact
 */
export async function createContact(options: CreateContactOptions) {
  return await prisma.contact.create({
    data: {
      name: options.name,
      email: options.email,
      phone: options.phone,
      whatsapp: options.whatsapp,
      twitterHandle: options.twitterHandle,
      facebookId: options.facebookId,
      tags: options.tags || [],
      customFields: options.customFields,
      status: 'ACTIVE',
    },
  });
}

/**
 * Find or create contact by phone/email
 */
export async function findOrCreateContact(
  identifier: { phone?: string; email?: string; whatsapp?: string }
) {
  // Try to find existing contact
  const existing = await prisma.contact.findFirst({
    where: {
      OR: [
        identifier.phone ? { phone: identifier.phone } : {},
        identifier.email ? { email: identifier.email } : {},
        identifier.whatsapp ? { whatsapp: identifier.whatsapp } : {},
      ].filter((obj) => Object.keys(obj).length > 0),
    },
  });

  if (existing) {
    return existing;
  }

  // Create new contact
  return await createContact({
    ...identifier,
  });
}

/**
 * Update contact
 */
export async function updateContact(
  contactId: string,
  updates: Partial<CreateContactOptions> & { status?: ContactStatus }
) {
  return await prisma.contact.update({
    where: { id: contactId },
    data: updates,
  });
}

/**
 * Get contact with full details
 */
export async function getContactDetails(contactId: string) {
  return await prisma.contact.findUnique({
    where: { id: contactId },
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          sender: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      notes: {
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      scheduledMessages: {
        where: { status: 'PENDING' },
        orderBy: { scheduledFor: 'asc' },
      },
    },
  });
}

/**
 * Search contacts
 */
export async function searchContacts(query: string, limit = 20) {
  return await prisma.contact.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { phone: { contains: query } },
      ],
    },
    orderBy: { lastContactedAt: 'desc' },
    take: limit,
  });
}

/**
 * Get contacts with recent activity
 */
export async function getRecentContacts(limit = 10) {
  return await prisma.contact.findMany({
    where: {
      status: 'ACTIVE',
      lastContactedAt: { not: null },
    },
    orderBy: { lastContactedAt: 'desc' },
    take: limit,
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });
}

/**
 * Merge duplicate contacts
 */
export async function mergeContacts(primaryId: string, duplicateId: string) {
  // Transfer all messages to primary contact
  await prisma.message.updateMany({
    where: { contactId: duplicateId },
    data: { contactId: primaryId },
  });

  // Transfer all notes
  await prisma.note.updateMany({
    where: { contactId: duplicateId },
    data: { contactId: primaryId },
  });

  // Transfer scheduled messages
  await prisma.scheduledMessage.updateMany({
    where: { contactId: duplicateId },
    data: { contactId: primaryId },
  });

  // Delete duplicate contact
  await prisma.contact.delete({
    where: { id: duplicateId },
  });

  return await getContactDetails(primaryId);
}
