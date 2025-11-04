/**
 * Channel Factory - Unified Message Sending
 * Factory pattern for sending messages across different channels
 */

import { MessageChannel } from '@prisma/client';
import { sendSMS, SMSResponse } from './sms.service';
import { sendWhatsApp, WhatsAppResponse } from './whatsapp.service';
import { sendEmail, EmailResponse } from './email.service';

export type ChannelResponse = SMSResponse | WhatsAppResponse | EmailResponse;

export interface SendMessageParams {
  channel: MessageChannel;
  to: string;
  body: string;
  subject?: string; // For EMAIL only
  mediaUrls?: string[]; // For SMS/WhatsApp
}

/**
 * Send message via specified channel
 * @param params - Message parameters with channel specification
 * @returns Response with success status and message ID
 */
export async function sendMessage(params: SendMessageParams): Promise<ChannelResponse> {
  switch (params.channel) {
    case 'SMS':
      return sendSMS({
        to: params.to,
        body: params.body,
        mediaUrls: params.mediaUrls,
      });

    case 'WHATSAPP':
      return sendWhatsApp({
        to: params.to,
        body: params.body,
        mediaUrls: params.mediaUrls,
      });

    case 'EMAIL':
      if (!params.subject) {
        return {
          success: false,
          error: 'Email requires a subject',
        };
      }
      return sendEmail({
        to: params.to,
        subject: params.subject,
        body: params.body,
      });

    default:
      return {
        success: false,
        error: `Unsupported channel: ${params.channel}`,
      };
  }
}

/**
 * Get channel capabilities
 */
export function getChannelCapabilities(channel: MessageChannel) {
  switch (channel) {
    case 'SMS':
      return {
        supportsMedia: true,
        supportsScheduling: true,
        maxLength: 1600,
        requiresSubject: false,
      };
    case 'WHATSAPP':
      return {
        supportsMedia: true,
        supportsScheduling: true,
        maxLength: 4096,
        requiresSubject: false,
      };
    case 'EMAIL':
      return {
        supportsMedia: false,
        supportsScheduling: true,
        maxLength: 50000,
        requiresSubject: true,
      };
    default:
      return null;
  }
}

/**
 * Validate message for channel
 */
export function validateMessage(params: SendMessageParams): { valid: boolean; error?: string } {
  const capabilities = getChannelCapabilities(params.channel);
  
  if (!capabilities) {
    return { valid: false, error: 'Unsupported channel' };
  }

  if (params.body.length > capabilities.maxLength) {
    return { 
      valid: false, 
      error: `Message too long. Max ${capabilities.maxLength} characters for ${params.channel}` 
    };
  }

  if (capabilities.requiresSubject && !params.subject) {
    return { valid: false, error: 'Subject is required for email' };
  }

  return { valid: true };
}
