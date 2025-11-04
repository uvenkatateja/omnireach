/**
 * Analytics Service
 * Business logic for analytics calculations and aggregations
 */

import { prisma } from '../prisma';
import { MessageChannel } from '@prisma/client';

/**
 * Calculate daily analytics for a team
 */
export async function calculateDailyAnalytics(teamId: string, date: Date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  // Get all messages for the day
  const messages = await prisma.message.findMany({
    where: {
      teamId,
      createdAt: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
  });

  // Group by channel
  const channels = ['SMS', 'WHATSAPP', 'EMAIL', 'TWITTER', 'FACEBOOK', 'VOICE'] as MessageChannel[];

  for (const channel of channels) {
    const channelMessages = messages.filter((m) => m.channel === channel);

    const sent = channelMessages.filter((m) => m.direction === 'OUTBOUND');
    const received = channelMessages.filter((m) => m.direction === 'INBOUND');
    const delivered = channelMessages.filter((m) => m.status === 'DELIVERED');
    const failed = channelMessages.filter((m) => m.status === 'FAILED');

    // Calculate average response time (in minutes)
    let totalResponseTime = 0;
    let responseCount = 0;

    for (const inbound of received) {
      // Find next outbound message in same thread
      const response = sent.find(
        (s) =>
          s.threadId === inbound.threadId &&
          s.createdAt > inbound.createdAt
      );

      if (response) {
        const responseTime =
          (response.createdAt.getTime() - inbound.createdAt.getTime()) / 1000 / 60;
        totalResponseTime += responseTime;
        responseCount++;
      }
    }

    const avgResponseTime = responseCount > 0 ? totalResponseTime / responseCount : null;
    const responseRate = received.length > 0 ? (responseCount / received.length) * 100 : null;

    // Upsert analytics record
    await prisma.analytics.upsert({
      where: {
        teamId_date_channel: {
          teamId,
          date: startOfDay,
          channel,
        },
      },
      update: {
        messagesSent: sent.length,
        messagesReceived: received.length,
        messagesDelivered: delivered.length,
        messagesFailed: failed.length,
        avgResponseTime,
        responseRate,
      },
      create: {
        teamId,
        date: startOfDay,
        channel,
        messagesSent: sent.length,
        messagesReceived: received.length,
        messagesDelivered: delivered.length,
        messagesFailed: failed.length,
        avgResponseTime,
        responseRate,
        conversions: 0,
      },
    });
  }
}

/**
 * Get analytics summary for date range
 */
export async function getAnalyticsSummary(
  teamId: string,
  startDate: Date,
  endDate: Date,
  channel?: MessageChannel
) {
  const where: any = {
    teamId,
    date: {
      gte: startDate,
      lte: endDate,
    },
  };

  if (channel) {
    where.channel = channel;
  }

  const analytics = await prisma.analytics.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  return analytics;
}

/**
 * Get channel performance comparison
 */
export async function getChannelPerformance(teamId: string, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const analytics = await prisma.analytics.findMany({
    where: {
      teamId,
      date: { gte: startDate },
    },
  });

  // Aggregate by channel
  const byChannel = analytics.reduce((acc: any, record) => {
    if (!acc[record.channel]) {
      acc[record.channel] = {
        channel: record.channel,
        messagesSent: 0,
        messagesReceived: 0,
        messagesDelivered: 0,
        messagesFailed: 0,
        conversions: 0,
        avgResponseTimes: [],
        responseRates: [],
      };
    }

    acc[record.channel].messagesSent += record.messagesSent;
    acc[record.channel].messagesReceived += record.messagesReceived;
    acc[record.channel].messagesDelivered += record.messagesDelivered;
    acc[record.channel].messagesFailed += record.messagesFailed;
    acc[record.channel].conversions += record.conversions;

    if (record.avgResponseTime) {
      acc[record.channel].avgResponseTimes.push(record.avgResponseTime);
    }
    if (record.responseRate) {
      acc[record.channel].responseRates.push(record.responseRate);
    }

    return acc;
  }, {});

  // Calculate averages
  return Object.values(byChannel).map((channel: any) => ({
    channel: channel.channel,
    messagesSent: channel.messagesSent,
    messagesReceived: channel.messagesReceived,
    messagesDelivered: channel.messagesDelivered,
    messagesFailed: channel.messagesFailed,
    conversions: channel.conversions,
    deliveryRate:
      channel.messagesSent > 0
        ? (channel.messagesDelivered / channel.messagesSent) * 100
        : 0,
    avgResponseTime:
      channel.avgResponseTimes.length > 0
        ? channel.avgResponseTimes.reduce((a: number, b: number) => a + b, 0) /
          channel.avgResponseTimes.length
        : null,
    avgResponseRate:
      channel.responseRates.length > 0
        ? channel.responseRates.reduce((a: number, b: number) => a + b, 0) /
          channel.responseRates.length
        : null,
  }));
}
