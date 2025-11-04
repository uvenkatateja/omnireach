/**
 * Twilio Integration
 * Handles SMS, WhatsApp, and Voice communications via Twilio API
 */

import twilio, { Twilio } from 'twilio';
import { env } from '@/src/config/env';

let twilioClient: Twilio | null = null;

/**
 * Initialize Twilio client with credentials
 * @param accountSid - Twilio Account SID (optional, uses env if not provided)
 * @param authToken - Twilio Auth Token (optional, uses env if not provided)
 */
export function initTwilioClient(accountSid?: string, authToken?: string): Twilio {
  const sid = accountSid || env.TWILIO_ACCOUNT_SID;
  const token = authToken || env.TWILIO_AUTH_TOKEN;

  if (!sid || !token) {
    throw new Error('Twilio credentials not configured');
  }

  if (!twilioClient) {
    twilioClient = twilio(sid, token);
  }

  return twilioClient;
}

/**
 * Get Twilio client instance
 */
export function getTwilioClient(): Twilio {
  if (!twilioClient) {
    return initTwilioClient();
  }
  return twilioClient;
}

export interface SendSMSOptions {
  to: string;
  from: string;
  body: string;
  mediaUrl?: string[];
  statusCallback?: string;
}

/**
 * Send SMS message via Twilio
 * @param options - SMS sending options
 * @returns Message SID and status
 */
export async function sendSMS(options: SendSMSOptions) {
  try {
    const client = getTwilioClient();
    
    const message = await client.messages.create({
      to: options.to,
      from: options.from,
      body: options.body,
      mediaUrl: options.mediaUrl,
      statusCallback: options.statusCallback,
    });

    return {
      success: true,
      messageSid: message.sid,
      status: message.status,
      error: null,
    };
  } catch (error: any) {
    console.error('Twilio SMS error:', error);
    return {
      success: false,
      messageSid: null,
      status: 'failed',
      error: error.message || 'Failed to send SMS',
      errorCode: error.code,
    };
  }
}

export interface SendWhatsAppOptions {
  to: string;
  from: string;
  body: string;
  mediaUrl?: string[];
  statusCallback?: string;
}

/**
 * Send WhatsApp message via Twilio
 * @param options - WhatsApp sending options
 * @returns Message SID and status
 */
export async function sendWhatsApp(options: SendWhatsAppOptions) {
  try {
    const client = getTwilioClient();
    
    // Format numbers for WhatsApp (must start with 'whatsapp:')
    const to = options.to.startsWith('whatsapp:') ? options.to : `whatsapp:${options.to}`;
    const from = options.from.startsWith('whatsapp:') ? options.from : `whatsapp:${options.from}`;

    const message = await client.messages.create({
      to,
      from,
      body: options.body,
      mediaUrl: options.mediaUrl,
      statusCallback: options.statusCallback,
    });

    return {
      success: true,
      messageSid: message.sid,
      status: message.status,
      error: null,
    };
  } catch (error: any) {
    console.error('Twilio WhatsApp error:', error);
    return {
      success: false,
      messageSid: null,
      status: 'failed',
      error: error.message || 'Failed to send WhatsApp message',
      errorCode: error.code,
    };
  }
}

export interface MakeCallOptions {
  to: string;
  from: string;
  url: string; // TwiML URL for call instructions
  statusCallback?: string;
}

/**
 * Make voice call via Twilio
 * @param options - Call options
 * @returns Call SID and status
 */
export async function makeCall(options: MakeCallOptions) {
  try {
    const client = getTwilioClient();
    
    const call = await client.calls.create({
      to: options.to,
      from: options.from,
      url: options.url,
      statusCallback: options.statusCallback,
    });

    return {
      success: true,
      callSid: call.sid,
      status: call.status,
      error: null,
    };
  } catch (error: any) {
    console.error('Twilio Call error:', error);
    return {
      success: false,
      callSid: null,
      status: 'failed',
      error: error.message || 'Failed to make call',
      errorCode: error.code,
    };
  }
}

/**
 * Validate Twilio webhook signature for security
 * @param signature - X-Twilio-Signature header
 * @param url - Full webhook URL
 * @param params - Request body params
 * @returns Whether signature is valid
 */
export function validateWebhookSignature(
  signature: string,
  url: string,
  params: Record<string, any>
): boolean {
  try {
    // Twilio webhook validation using crypto
    const crypto = require('crypto');
    const authToken = env.TWILIO_AUTH_TOKEN!;
    
    // Create signature
    const data = Object.keys(params)
      .sort()
      .reduce((acc, key) => acc + key + params[key], url);
    
    const expectedSignature = crypto
      .createHmac('sha1', authToken)
      .update(Buffer.from(data, 'utf-8'))
      .digest('base64');
    
    return signature === expectedSignature;
  } catch (error) {
    console.error('Webhook validation error:', error);
    return false;
  }
}

/**
 * Get message status from Twilio
 * @param messageSid - Twilio Message SID
 * @returns Message details
 */
export async function getMessageStatus(messageSid: string) {
  try {
    const client = getTwilioClient();
    const message = await client.messages(messageSid).fetch();

    return {
      success: true,
      status: message.status,
      error: message.errorCode ? message.errorMessage : null,
      errorCode: message.errorCode,
      dateSent: message.dateSent,
      dateUpdated: message.dateUpdated,
    };
  } catch (error: any) {
    console.error('Failed to fetch message status:', error);
    return {
      success: false,
      status: 'unknown',
      error: error.message,
    };
  }
}

/**
 * List available Twilio phone numbers (for trial setup)
 * @param countryCode - ISO country code (default: US)
 * @returns Available phone numbers
 */
export async function listAvailablePhoneNumbers(countryCode: string = 'US') {
  try {
    const client = getTwilioClient();
    
    const numbers = await client.availablePhoneNumbers(countryCode).local.list({
      limit: 10,
    });

    return {
      success: true,
      numbers: numbers.map((num) => ({
        phoneNumber: num.phoneNumber,
        friendlyName: num.friendlyName,
        capabilities: num.capabilities,
      })),
    };
  } catch (error: any) {
    console.error('Failed to list phone numbers:', error);
    return {
      success: false,
      numbers: [],
      error: error.message,
    };
  }
}

/**
 * Purchase/provision a Twilio phone number
 * @param phoneNumber - Phone number to purchase
 * @returns Purchased number details
 */
export async function purchasePhoneNumber(phoneNumber: string) {
  try {
    const client = getTwilioClient();
    
    const number = await client.incomingPhoneNumbers.create({
      phoneNumber,
      smsUrl: env.TWILIO_WEBHOOK_URL,
      voiceUrl: env.TWILIO_WEBHOOK_URL,
    });

    return {
      success: true,
      sid: number.sid,
      phoneNumber: number.phoneNumber,
    };
  } catch (error: any) {
    console.error('Failed to purchase phone number:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Check if Twilio is in trial mode
 * @returns Whether account is in trial mode
 */
export async function isTrialAccount(): Promise<boolean> {
  try {
    const client = getTwilioClient();
    const account = await client.api.accounts(client.accountSid).fetch();
    return account.type === 'Trial';
  } catch (error) {
    console.error('Failed to check trial status:', error);
    return false;
  }
}
