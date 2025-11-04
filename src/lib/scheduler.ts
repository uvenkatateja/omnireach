/**
 * Auto-Text Scheduler
 * Handles scheduled message processing and automation
 */

import { prisma } from './prisma';
import { sendMessage } from './integrations';
import { MessageChannel } from '@prisma/client';

/**
 * Process all pending scheduled messages
 * Run this function via cron job every minute
 */
export async function processScheduledMessages() {
  console.log('🔄 Processing scheduled messages...');

  const now = new Date();

  try {
    // Find all pending messages scheduled for now or earlier
    const scheduledMessages = await prisma.scheduledMessage.findMany({
      where: {
        status: 'PENDING',
        scheduledFor: {
          lte: now,
        },
      },
      include: {
        contact: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        scheduledFor: 'asc',
      },
    });

    console.log(`📬 Found ${scheduledMessages.length} messages to send`);

    const results = {
      sent: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Process each message
    for (const scheduled of scheduledMessages) {
      try {
        // Determine recipient based on channel
        let recipient: string | undefined;

        switch (scheduled.channel) {
          case 'SMS':
            recipient = scheduled.contact.phone || undefined;
            break;
          case 'WHATSAPP':
            recipient = scheduled.contact.whatsapp || scheduled.contact.phone || undefined;
            break;
          case 'EMAIL':
            recipient = scheduled.contact.email || undefined;
            break;
          default:
            throw new Error(`Unsupported channel: ${scheduled.channel}`);
        }

        if (!recipient) {
          throw new Error(`No ${scheduled.channel} contact info for ${scheduled.contact.name}`);
        }

        // Send message using integration factory
        const result = await sendMessage(scheduled.channel, {
          to: recipient,
          body: scheduled.body,
          subject: scheduled.subject,
          mediaUrls: scheduled.mediaUrls,
        });

        if (result.success) {
          // Create message record
          const message = await prisma.message.create({
            data: {
              body: scheduled.body,
              subject: scheduled.subject,
              mediaUrls: scheduled.mediaUrls,
              channel: scheduled.channel,
              direction: 'OUTBOUND',
              status: result.status || 'SENT',
              toNumber: recipient,
              contactId: scheduled.contactId,
              senderId: scheduled.createdById,
              threadId: `${scheduled.contactId}-${scheduled.channel}`,
              externalId: result.messageId,
              sentAt: new Date(),
            },
          });

          // Update scheduled message
          await prisma.scheduledMessage.update({
            where: { id: scheduled.id },
            data: {
              status: 'SENT',
              messageId: message.id,
              sentAt: new Date(),
            },
          });

          // Update contact's last contacted timestamp
          await prisma.contact.update({
            where: { id: scheduled.contactId },
            data: { lastContactedAt: new Date() },
          });

          // Log activity
          await prisma.activityLog.create({
            data: {
              type: 'MESSAGE_SENT',
              description: `Scheduled ${scheduled.channel} message sent to ${scheduled.contact.name || recipient}`,
              userId: scheduled.createdById,
              metadata: {
                scheduledMessageId: scheduled.id,
                messageId: message.id,
                contactId: scheduled.contactId,
                channel: scheduled.channel,
              },
            },
          });

          console.log(`✅ Sent scheduled message ${scheduled.id} via ${scheduled.channel}`);
          results.sent++;
        } else {
          throw new Error(result.error || 'Unknown error');
        }
      } catch (error: any) {
        console.error(`❌ Failed to send scheduled message ${scheduled.id}:`, error.message);

        // Mark as failed
        await prisma.scheduledMessage.update({
          where: { id: scheduled.id },
          data: {
            status: 'FAILED',
            errorMessage: error.message,
          },
        });

        results.failed++;
        results.errors.push(`${scheduled.id}: ${error.message}`);
      }
    }

    console.log(`✅ Processing complete: ${results.sent} sent, ${results.failed} failed`);
    return results;
  } catch (error: any) {
    console.error('❌ Scheduler error:', error);
    throw error;
  }
}

/**
 * Schedule a follow-up message
 * Example: "Follow-up in 3 days"
 */
export async function scheduleFollowUp(params: {
  contactId: string;
  userId: string;
  channel: MessageChannel;
  body: string;
  subject?: string;
  daysFromNow: number;
  templateName?: string;
}) {
  const scheduledFor = new Date();
  scheduledFor.setDate(scheduledFor.getDate() + params.daysFromNow);

  const scheduledMessage = await prisma.scheduledMessage.create({
    data: {
      body: params.body,
      subject: params.subject,
      channel: params.channel,
      contactId: params.contactId,
      scheduledFor,
      templateName: params.templateName || `Follow-up in ${params.daysFromNow} days`,
      createdById: params.userId,
      status: 'PENDING',
    },
  });

  console.log(`📅 Scheduled follow-up message for ${scheduledFor.toISOString()}`);
  return scheduledMessage;
}

/**
 * Schedule a recurring message
 * Example: Weekly check-in every Monday
 */
export async function scheduleRecurringMessage(params: {
  contactId: string;
  userId: string;
  channel: MessageChannel;
  body: string;
  subject?: string;
  recurringPattern: string; // Cron-like pattern
  templateName?: string;
}) {
  const scheduledMessage = await prisma.scheduledMessage.create({
    data: {
      body: params.body,
      subject: params.subject,
      channel: params.channel,
      contactId: params.contactId,
      scheduledFor: new Date(), // Will be calculated based on pattern
      templateName: params.templateName,
      isRecurring: true,
      recurringPattern: params.recurringPattern,
      createdById: params.userId,
      status: 'PENDING',
    },
  });

  console.log(`🔁 Scheduled recurring message with pattern: ${params.recurringPattern}`);
  return scheduledMessage;
}

/**
 * Cancel a scheduled message
 */
export async function cancelScheduledMessage(messageId: string) {
  const updated = await prisma.scheduledMessage.update({
    where: { id: messageId },
    data: { status: 'CANCELLED' },
  });

  console.log(`🚫 Cancelled scheduled message ${messageId}`);
  return updated;
}

/**
 * Get upcoming scheduled messages for a contact
 */
export async function getUpcomingMessages(contactId: string) {
  return await prisma.scheduledMessage.findMany({
    where: {
      contactId,
      status: 'PENDING',
      scheduledFor: {
        gte: new Date(),
      },
    },
    orderBy: {
      scheduledFor: 'asc',
    },
  });
}

/**
 * Get scheduled messages statistics
 */
export async function getSchedulerStats() {
  const [pending, sent, failed, total] = await Promise.all([
    prisma.scheduledMessage.count({
      where: { status: 'PENDING' },
    }),
    prisma.scheduledMessage.count({
      where: { status: 'SENT' },
    }),
    prisma.scheduledMessage.count({
      where: { status: 'FAILED' },
    }),
    prisma.scheduledMessage.count(),
  ]);

  return {
    pending,
    sent,
    failed,
    total,
    successRate: total > 0 ? ((sent / total) * 100).toFixed(1) : '0',
  };
}

/**
 * Reschedule a failed message
 */
export async function rescheduleMessage(messageId: string, newScheduledFor: Date) {
  const updated = await prisma.scheduledMessage.update({
    where: { id: messageId },
    data: {
      status: 'PENDING',
      scheduledFor: newScheduledFor,
      errorMessage: null,
    },
  });

  console.log(`🔄 Rescheduled message ${messageId} for ${newScheduledFor.toISOString()}`);
  return updated;
}

/**
 * Process recurring messages
 * Calculate next occurrence and create new scheduled message
 */
export async function processRecurringMessages() {
  console.log('🔁 Processing recurring messages...');

  const recurringMessages = await prisma.scheduledMessage.findMany({
    where: {
      isRecurring: true,
      status: 'SENT',
      recurringPattern: {
        not: null,
      },
    },
    include: {
      contact: true,
    },
  });

  for (const message of recurringMessages) {
    try {
      // Calculate next occurrence based on pattern
      // For simplicity, we'll add 7 days for weekly patterns
      const nextOccurrence = new Date(message.sentAt || message.scheduledFor);
      nextOccurrence.setDate(nextOccurrence.getDate() + 7);

      // Create new scheduled message
      await prisma.scheduledMessage.create({
        data: {
          body: message.body,
          subject: message.subject,
          mediaUrls: message.mediaUrls,
          channel: message.channel,
          contactId: message.contactId,
          scheduledFor: nextOccurrence,
          templateName: message.templateName,
          isRecurring: true,
          recurringPattern: message.recurringPattern,
          createdById: message.createdById,
          status: 'PENDING',
        },
      });

      console.log(`🔁 Created next occurrence for recurring message ${message.id}`);
    } catch (error: any) {
      console.error(`❌ Failed to process recurring message ${message.id}:`, error.message);
    }
  }
}

/**
 * Bulk schedule messages
 * Schedule the same message to multiple contacts
 */
export async function bulkScheduleMessages(params: {
  contactIds: string[];
  userId: string;
  channel: MessageChannel;
  body: string;
  subject?: string;
  scheduledFor: Date;
  templateName?: string;
}) {
  const scheduledMessages = await prisma.scheduledMessage.createMany({
    data: params.contactIds.map((contactId) => ({
      body: params.body,
      subject: params.subject,
      channel: params.channel,
      contactId,
      scheduledFor: params.scheduledFor,
      templateName: params.templateName,
      createdById: params.userId,
      status: 'PENDING',
    })),
  });

  console.log(`📬 Bulk scheduled ${params.contactIds.length} messages`);
  return scheduledMessages;
}
