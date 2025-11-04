/**
 * Application Constants
 * Centralized location for all static configuration values
 */

export const APP_CONFIG = {
  name: 'OmniReach',
  description: 'Unified Multi-Channel Customer Outreach Platform',
  version: '1.0.0',
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  MIN_PAGE_SIZE: 10,
} as const;

export const MESSAGE_LIMITS = {
  MAX_BODY_LENGTH: 1600, // SMS limit
  MAX_SUBJECT_LENGTH: 200,
  MAX_MEDIA_FILES: 10,
  MAX_FILE_SIZE_MB: 5,
} as const;

export const RATE_LIMITS = {
  SMS_PER_MINUTE: 60,
  WHATSAPP_PER_MINUTE: 60,
  EMAIL_PER_MINUTE: 100,
  API_REQUESTS_PER_MINUTE: 100,
} as const;

export const CACHE_TTL = {
  USER_SESSION: 3600, // 1 hour
  CONTACTS: 300, // 5 minutes
  MESSAGES: 60, // 1 minute
  ANALYTICS: 1800, // 30 minutes
} as const;

export const TWILIO_CONFIG = {
  SANDBOX_WHATSAPP_NUMBER: '+14155238886',
  TRIAL_MODE_MESSAGE_PREFIX: '[TRIAL]',
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 1000,
} as const;

export const CONTACT_STATUSES = {
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  BLOCKED: 'BLOCKED',
} as const;

export const MESSAGE_CHANNELS = {
  SMS: 'SMS',
  WHATSAPP: 'WHATSAPP',
  EMAIL: 'EMAIL',
  TWITTER: 'TWITTER',
  FACEBOOK: 'FACEBOOK',
  VOICE: 'VOICE',
} as const;

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
  VIEWER: 'VIEWER',
} as const;

export const ANALYTICS_PERIODS = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  QUARTER: 'quarter',
  YEAR: 'year',
  CUSTOM: 'custom',
} as const;

// Channel-specific configuration
export const CHANNEL_CONFIG = {
  SMS: {
    name: 'SMS',
    icon: 'MessageSquare',
    color: 'blue',
    maxLength: 1600,
    supportMedia: true,
  },
  WHATSAPP: {
    name: 'WhatsApp',
    icon: 'MessageCircle',
    color: 'green',
    maxLength: 4096,
    supportMedia: true,
  },
  EMAIL: {
    name: 'Email',
    icon: 'Mail',
    color: 'purple',
    maxLength: 50000,
    supportMedia: true,
  },
  TWITTER: {
    name: 'Twitter/X',
    icon: 'Twitter',
    color: 'sky',
    maxLength: 280,
    supportMedia: true,
  },
  FACEBOOK: {
    name: 'Facebook',
    icon: 'Facebook',
    color: 'indigo',
    maxLength: 8000,
    supportMedia: true,
  },
  VOICE: {
    name: 'Voice Call',
    icon: 'Phone',
    color: 'emerald',
    maxLength: 0,
    supportMedia: false,
  },
} as const;

// Webhook event types
export const WEBHOOK_EVENTS = {
  MESSAGE_SENT: 'message.sent',
  MESSAGE_DELIVERED: 'message.delivered',
  MESSAGE_READ: 'message.read',
  MESSAGE_FAILED: 'message.failed',
  MESSAGE_RECEIVED: 'message.received',
} as const;

// Cron patterns for scheduled messages
export const CRON_PATTERNS = {
  DAILY: '0 9 * * *', // 9 AM daily
  WEEKLY: '0 9 * * 1', // 9 AM every Monday
  MONTHLY: '0 9 1 * *', // 9 AM on 1st of month
} as const;
