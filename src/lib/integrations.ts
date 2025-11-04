/**
 * Channel Integration Factory
 * Unified interface for sending messages across all channels
 */

import { MessageChannel, MessageStatus } from '@prisma/client';
import { sendSMS } from './channels/sms.service';
import { sendWhatsApp } from './channels/whatsapp.service';
import { sendEmail } from './channels/email.service';

export interface SendMessageParams {
  to: string;
  body: string;
  subject?: string;
  mediaUrls?: string[];
}

export interface SendMessageResult {
  success: boolean;
  messageId?: string;
  status?: MessageStatus;
  error?: string;
}

/**
 * Send message through appropriate channel
 * @param channel - Message channel (SMS, WHATSAPP, EMAIL, etc.)
 * @param params - Message parameters
 * @returns Result with success status and message ID
 */
export async function sendMessage(
  channel: MessageChannel,
  params: SendMessageParams
): Promise<SendMessageResult> {
  try {
    switch (channel) {
      case 'SMS':
        return await sendSMS({
          to: params.to,
          body: params.body,
          mediaUrls: params.mediaUrls,
        });

      case 'WHATSAPP':
        return await sendWhatsApp({
          to: params.to,
          body: params.body,
          mediaUrls: params.mediaUrls,
        });

      case 'EMAIL':
        return await sendEmail({
          to: params.to,
          subject: params.subject || 'Message from OmniReach',
          body: params.body,
        });

      case 'TWITTER':
        // TODO: Implement Twitter DM integration
        throw new Error('Twitter integration not yet implemented');

      case 'FACEBOOK':
        // TODO: Implement Facebook Messenger integration
        throw new Error('Facebook integration not yet implemented');

      case 'VOICE':
        // TODO: Implement voice call integration
        throw new Error('Voice integration not yet implemented');

      default:
        throw new Error(`Unsupported channel: ${channel}`);
    }
  } catch (error: any) {
    console.error(`Failed to send ${channel} message:`, error);
    return {
      success: false,
      error: error.message || 'Failed to send message',
    };
  }
}

/**
 * Validate channel configuration
 * @param channel - Channel to validate
 * @returns Whether channel is properly configured
 */
export function isChannelConfigured(channel: MessageChannel): boolean {
  switch (channel) {
    case 'SMS':
      return !!(
        process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_PHONE_NUMBER
      );

    case 'WHATSAPP':
      return !!(
        process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_WHATSAPP_NUMBER
      );

    case 'EMAIL':
      return !!(
        process.env.RESEND_API_KEY &&
        process.env.EMAIL_FROM
      );

    case 'TWITTER':
    case 'FACEBOOK':
    case 'VOICE':
      return false; // Not yet implemented

    default:
      return false;
  }
}

/**
 * Get list of configured channels
 * @returns Array of available channels
 */
export function getAvailableChannels(): MessageChannel[] {
  const channels: MessageChannel[] = [];

  if (isChannelConfigured('SMS')) channels.push('SMS');
  if (isChannelConfigured('WHATSAPP')) channels.push('WHATSAPP');
  if (isChannelConfigured('EMAIL')) channels.push('EMAIL');

  return channels;
}
