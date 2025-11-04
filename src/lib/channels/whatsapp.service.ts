/**
 * WhatsApp Channel Service - Twilio Integration
 * Handles sending WhatsApp messages via Twilio API
 */

import twilio from 'twilio';
import { MessageStatus } from '@prisma/client';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;

// Initialize Twilio client
const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

export interface SendWhatsAppParams {
  to: string;
  body: string;
  mediaUrls?: string[];
}

export interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  status?: MessageStatus;
  error?: string;
}

/**
 * Send WhatsApp message via Twilio
 * @param params - WhatsApp parameters (to, body, mediaUrls)
 * @returns Response with success status and message ID
 */
export async function sendWhatsApp(params: SendWhatsAppParams): Promise<WhatsAppResponse> {
  try {
    if (!client) {
      throw new Error('Twilio client not initialized. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN');
    }

    if (!fromNumber) {
      throw new Error('TWILIO_WHATSAPP_NUMBER not configured');
    }

    // Normalize phone number
    let normalizedPhone = params.to.trim().replace(/[^\d+]/g, '');

    // Add country code if missing
    if (!normalizedPhone.startsWith('+')) {
      if (normalizedPhone.length === 10) {
        normalizedPhone = `+1${normalizedPhone}`;
      } else {
        normalizedPhone = `+${normalizedPhone}`;
      }
    }

    // Format for WhatsApp (must have whatsapp: prefix)
    const whatsappTo = normalizedPhone.startsWith('whatsapp:') 
      ? normalizedPhone 
      : `whatsapp:${normalizedPhone}`;
    
    const whatsappFrom = fromNumber.startsWith('whatsapp:')
      ? fromNumber
      : `whatsapp:${fromNumber}`;

    console.log('💬 Sending WhatsApp via Twilio:', {
      from: whatsappFrom,
      to: whatsappTo,
      originalTo: params.to,
      bodyLength: params.body.length,
      hasMedia: !!params.mediaUrls?.length,
    });

    // Send message via Twilio
    const message = await client.messages.create({
      from: whatsappFrom,
      to: whatsappTo,
      body: params.body,
      ...(params.mediaUrls?.length && { mediaUrl: params.mediaUrls }),
    });

    console.log('✅ WhatsApp sent successfully:', {
      sid: message.sid,
      status: message.status,
    });

    return {
      success: true,
      messageId: message.sid,
      status: mapTwilioStatus(message.status),
    };
  } catch (error: any) {
    console.error('❌ WhatsApp send error:', error);

    return {
      success: false,
      error: error.message || 'Failed to send WhatsApp message',
    };
  }
}

/**
 * Map Twilio status to Prisma MessageStatus enum
 */
function mapTwilioStatus(twilioStatus: string): MessageStatus {
  switch (twilioStatus) {
    case 'queued':
    case 'sending':
      return 'QUEUED';
    case 'sent':
      return 'SENT';
    case 'delivered':
      return 'DELIVERED';
    case 'read':
      return 'READ';
    case 'failed':
    case 'undelivered':
      return 'FAILED';
    default:
      return 'PENDING';
  }
}

/**
 * Validate WhatsApp configuration
 */
export function validateWhatsAppConfig(): { valid: boolean; error?: string } {
  if (!accountSid || !authToken) {
    return {
      valid: false,
      error: 'Twilio credentials not configured',
    };
  }

  if (!fromNumber) {
    return {
      valid: false,
      error: 'Twilio WhatsApp number not configured',
    };
  }

  return { valid: true };
}
