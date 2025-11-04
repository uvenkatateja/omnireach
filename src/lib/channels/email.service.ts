/**
 * Email Channel Service - Resend Integration
 * Handles sending emails via Resend API
 */

import { Resend } from 'resend';
import { MessageStatus } from '@prisma/client';

const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.EMAIL_FROM || 'noreply@omnireach.app';

// Initialize Resend client
const resend = apiKey ? new Resend(apiKey) : null;

export interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
  html?: string;
  replyTo?: string;
  fromName?: string; // Name to display in "From" field
}

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  status?: MessageStatus;
  error?: string;
}

/**
 * Send Email via Resend
 * @param params - Email parameters (to, subject, body, html)
 * @returns Response with success status and message ID
 */
export async function sendEmail(params: SendEmailParams): Promise<EmailResponse> {
  try {
    if (!resend) {
      throw new Error('Resend client not initialized. Check RESEND_API_KEY');
    }

    if (!params.to.includes('@')) {
      throw new Error('Invalid email address');
    }

    // Format "From" field with sender name if provided
    // e.g., "Admin Name <support@triadforge.xyz>" or just "support@triadforge.xyz"
    const fromField = params.fromName 
      ? `${params.fromName} <${fromEmail}>`
      : fromEmail;

    console.log('📧 Sending Email via Resend:', {
      from: fromField,
      to: params.to,
      subject: params.subject,
      bodyLength: params.body.length,
    });

    // Convert plain text to HTML if HTML not provided
    const htmlContent = params.html || `<params.body}</pre>`;

    // Send email via Resend with proper "From" name to show sender
    const { data, error } = await resend.emails.send({
      from: fromField, // Shows sender name: "Admin Name <support@triadforge.xyz>"
      to: params.to,
      subject: params.subject,
      text: params.body,
      html: htmlContent,
      replyTo: params.replyTo || fromEmail, // Replies go to unified inbox
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log('✅ Email sent successfully:', {
      id: data?.id,
    });

    return {
      success: true,
      messageId: data?.id,
      status: 'SENT',
    };
  } catch (error: any) {
    console.error('❌ Email send error:', error);
    
    return {
      success: false,
      error: error.message || 'Failed to send email',
    };
  }
}

/**
 * Validate Email configuration
 */
export function validateEmailConfig(): { valid: boolean; error?: string } {
  if (!apiKey) {
    return {
      valid: false,
      error: 'Resend API key not configured',
    };
  }

  if (!fromEmail) {
    return {
      valid: false,
      error: 'Email FROM address not configured',
    };
  }

  return { valid: true };
}
