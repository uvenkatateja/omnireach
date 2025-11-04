/**
 * SMS Channel Service - Twilio Integration
 * Handles sending SMS messages via Twilio API
 */

import twilio from 'twilio';
import { MessageStatus } from '@prisma/client';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

// Initialize Twilio client
const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

export interface SendSMSParams {
  to: string;
  body: string;
  mediaUrls?: string[];
}

export interface SMSResponse {
  success: boolean;
  messageId?: string;
  status?: MessageStatus;
  error?: string;
}

/**
 * Send SMS via Twilio
 * @param params - SMS parameters (to, body, mediaUrls)
 * @returns Response with success status and message ID
 */
export async function sendSMS(params: SendSMSParams): Promise<SMSResponse> {
  try {
    if (!client) {
      throw new Error('Twilio client not initialized. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN');
    }

    if (!fromNumber) {
      throw new Error('TWILIO_PHONE_NUMBER not configured');
    }

    // Normalize phone number - add country code if missing
    let normalizedPhone = params.to.trim();

    // Remove any non-digit characters except +
    normalizedPhone = normalizedPhone.replace(/[^\d+]/g, '');

    // Add default country code (+1 for US) if missing
    if (!normalizedPhone.startsWith('+')) {
      // If it's a 10-digit number, assume US/Canada (+1)
      if (normalizedPhone.length === 10) {
        normalizedPhone = `+1${normalizedPhone}`;
      } else {
        // Otherwise, just add + prefix
        normalizedPhone = `+${normalizedPhone}`;
      }
    }

    console.log('📱 Sending SMS via Twilio:', {
      from: fromNumber,
      to: normalizedPhone,
      originalTo: params.to,
      bodyLength: params.body.length,
      hasMedia: !!params.mediaUrls?.length,
    });

    // Send message via Twilio
    const message = await client.messages.create({
      from: fromNumber,
      to: normalizedPhone,
      body: params.body,
      ...(params.mediaUrls?.length && { mediaUrl: params.mediaUrls }),
    });

    console.log('✅ SMS sent successfully:', {
      sid: message.sid,
      status: message.status,
    });

    return {
      success: true,
      messageId: message.sid,
      status: mapTwilioStatus(message.status),
    };
  } catch (error: any) {
    console.error('❌ SMS send error:', error);

    return {
      success: false,
      error: error.message || 'Failed to send SMS',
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
 * Validate SMS configuration
 */
export function validateSMSConfig(): { valid: boolean; error?: string } {
  if (!accountSid || !authToken) {
    return {
      valid: false,
      error: 'Twilio credentials not configured',
    };
  }

  if (!fromNumber) {
    return {
      valid: false,
      error: 'Twilio phone number not configured',
    };
  }

  return { valid: true };
}
