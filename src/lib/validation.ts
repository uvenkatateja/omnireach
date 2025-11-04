/**
 * Validation Schemas using Zod
 * Type-safe request validation for all API endpoints
 */

import { z } from 'zod';

// ===== AUTH SCHEMAS =====

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  teamName: z.string().min(2, 'Team name must be at least 2 characters').optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// ===== MESSAGE SCHEMAS =====

export const sendMessageSchema = z.object({
  contactId: z.string().cuid('Invalid contact ID'),
  channel: z.enum(['SMS', 'WHATSAPP', 'EMAIL', 'TWITTER', 'FACEBOOK', 'VOICE']),
  body: z.string().min(1, 'Message body is required').max(50000),
  subject: z.string().max(200).optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  scheduledFor: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }).optional(),
});

export const scheduleMessageSchema = z.object({
  contactId: z.string().cuid('Invalid contact ID'),
  channel: z.enum(['SMS', 'WHATSAPP', 'EMAIL', 'TWITTER', 'FACEBOOK']),
  body: z.string().min(1).max(50000),
  subject: z.string().max(200).optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  scheduledFor: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format',
  }),
  templateName: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.string().optional(),
});

export const fetchMessagesSchema = z.object({
  contactId: z.string().cuid().optional(),
  channel: z.enum(['SMS', 'WHATSAPP', 'EMAIL', 'TWITTER', 'FACEBOOK', 'VOICE']).optional(),
  status: z.enum(['PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'QUEUED']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(10).max(100).default(20),
  search: z.string().optional(),
});

// ===== CONTACT SCHEMAS =====

export const createContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[1-9]\d{7,14}$/, 'Invalid phone number').optional(),
  whatsapp: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid WhatsApp number').optional(),
  twitterHandle: z.string().regex(/^@?(\w){1,15}$/, 'Invalid Twitter handle').optional(),
  facebookId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  customFields: z.record(z.string(), z.any()).optional(),
}).refine(
  (data) => data.email || data.phone || data.whatsapp || data.twitterHandle || data.facebookId,
  {
    message: 'At least one contact method (email, phone, or social) is required',
  }
);

export const updateContactSchema = createContactSchema.partial().extend({
  id: z.string().cuid('Invalid contact ID'),
  status: z.enum(['ACTIVE', 'ARCHIVED', 'BLOCKED']).optional(),
});

export const deleteContactSchema = z.object({
  id: z.string().cuid('Invalid contact ID'),
});

// ===== NOTE SCHEMAS =====

export const createNoteSchema = z.object({
  contactId: z.string().cuid('Invalid contact ID'),
  content: z.string().min(1, 'Note content is required'),
  isPrivate: z.boolean().default(false),
  parentId: z.string().cuid().optional(),
  mentions: z.array(z.string().cuid()).optional(),
});

export const updateNoteSchema = z.object({
  id: z.string().cuid('Invalid note ID'),
  content: z.string().min(1).optional(),
  isPrivate: z.boolean().optional(),
});

export const deleteNoteSchema = z.object({
  id: z.string().cuid('Invalid note ID'),
});

// ===== ANALYTICS SCHEMAS =====

export const analyticsQuerySchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  channel: z.enum(['SMS', 'WHATSAPP', 'EMAIL', 'TWITTER', 'FACEBOOK', 'VOICE']).optional(),
  groupBy: z.enum(['day', 'week', 'month']).default('day'),
});

// ===== TEAM/SETTINGS SCHEMAS =====

export const updateTeamSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  twilioAccountSid: z.string().optional(),
  twilioAuthToken: z.string().optional(),
  twilioPhoneNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/).optional(),
  twilioWhatsAppNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/).optional(),
});

export const updateUserRoleSchema = z.object({
  userId: z.string().cuid('Invalid user ID'),
  role: z.enum(['ADMIN', 'EDITOR', 'VIEWER']),
});

// ===== WEBHOOK SCHEMAS =====

export const twilioWebhookSchema = z.object({
  MessageSid: z.string(),
  AccountSid: z.string(),
  From: z.string(),
  To: z.string(),
  Body: z.string().optional(),
  NumMedia: z.coerce.number().default(0),
  MediaUrl0: z.string().url().optional(),
  MediaContentType0: z.string().optional(),
  MessageStatus: z.string().optional(),
  ErrorCode: z.string().optional(),
  ErrorMessage: z.string().optional(),
});

// Type exports for TypeScript
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type ScheduleMessageInput = z.infer<typeof scheduleMessageSchema>;
export type FetchMessagesInput = z.infer<typeof fetchMessagesSchema>;
export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type DeleteContactInput = z.infer<typeof deleteContactSchema>;
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
export type DeleteNoteInput = z.infer<typeof deleteNoteSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type TwilioWebhookInput = z.infer<typeof twilioWebhookSchema>;
