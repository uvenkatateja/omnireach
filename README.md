# OmniReach - Unified Multi-Channel Customer Outreach Platform

A full-stack unified communication platform built with Next.js that aggregates messages from SMS, WhatsApp, Email, and social media channels into a single inbox. Designed for teams to manage customer outreach, collaborate in real-time, and track engagement analytics.

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture Decisions](#architecture-decisions)
- [Database Schema](#database-schema)
- [Integration Comparison](#integration-comparison)
- [Setup Instructions](#setup-instructions)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Security Considerations](#security-considerations)
- [Future Enhancements](#future-enhancements)

## Project Overview

OmniReach is a CRM-like unified inbox solution that centralizes customer communication across multiple channels. It eliminates context-switching for sales and support teams by providing:

- Unified message threading by contact across all channels
- Real-time collaboration with team members
- Message scheduling and automation
- Comprehensive analytics and reporting
- Role-based access control (Admin, Editor, Viewer)

### Core Workflow

1. Authenticate using credentials or Google OAuth
2. View unified inbox with threaded conversations
3. Send/reply across multiple channels (SMS, WhatsApp, Email, Social)
4. Schedule automated messages and follow-ups
5. Collaborate via internal notes with @mentions
6. Monitor engagement metrics in analytics dashboard

## Key Features

### 1. Multi-Channel Messaging

- **SMS/MMS**: Via Twilio API with media attachment support
- **WhatsApp**: Twilio Sandbox integration for testing
- **Email**: Resend API for outbound messaging
- **Social Media**: Twitter API v2 and Facebook Graph API support (optional)
- **Voice**: Twilio Client SDK for in-app VoIP calls

### 2. Unified Inbox

- Kanban-style interface with channel badges
- Conversation threading by contact
- Search and filter by status (unread, scheduled, archived)
- Real-time message updates via WebSockets
- Media preview and attachment handling

### 3. Contact Management

- Unified contact profiles with multi-channel identifiers
- Custom fields and tagging system
- Automatic duplicate detection and merging
- Contact history timeline
- Quick actions for communication

### 4. Team Collaboration

- Internal threaded notes on contacts
- @mentions for team notifications
- Real-time presence indicators
- Role-based note visibility (public/private)
- Edit tracking and conflict resolution

### 5. Message Scheduling & Automation

- Schedule messages for future delivery
- Recurring message patterns (cron-like)
- Template library for common responses
- Automated follow-up workflows
- Queue management with retry logic

### 6. Analytics Dashboard

- Message volume by channel
- Average response time tracking
- Engagement metrics (delivery, read rates)
- Conversion funnel analysis
- Exportable reports

### 7. Authentication & Authorization

- BetterAuth integration
- Credentials and Google OAuth providers
- Role-based access control (RBAC)
- Session management
- Protected API routes

## Tech Stack

### Frontend

- **Framework**: Next.js 15.5.6 (App Router, TypeScript)
- **UI Library**: React 19.1.0
- **Styling**: Tailwind CSS 4, Radix UI components
- **State Management**: TanStack React Query v5
- **Forms**: Native React with Zod validation
- **Real-time**: Socket.io Client
- **Charts**: Recharts for analytics visualization

### Backend

- **Runtime**: Node.js with Next.js API Routes
- **Database**: PostgreSQL via Prisma ORM v6.18
- **Authentication**: BetterAuth v1.3
- **Real-time**: Socket.io v4.8
- **Validation**: Zod v4.1
- **Encryption**: bcryptjs for passwords, custom encryption for private notes

### Integrations

- **Telephony**: Twilio SDK v5.10 (SMS, WhatsApp, Voice)
- **Email**: Resend API v6.4
- **Social**: Twitter API v2 v1.27, Facebook Graph API
- **Task Scheduling**: Custom cron implementation with Prisma

### Development Tools

- **Linting**: ESLint v9 with Next.js config
- **Type Checking**: TypeScript v5
- **Database Tools**: Prisma Studio, ERD Generator
- **Testing**: tsx for script execution

## Architecture Decisions

### 1. Data Normalization Strategy

All messages from different channels are normalized into a unified `Message` schema with:

- `channel` enum to identify source (SMS, WHATSAPP, EMAIL, etc.)
- `direction` enum for INBOUND/OUTBOUND classification
- `status` tracking for delivery lifecycle
- `threadId` for conversation grouping
- `externalId` for channel-specific message identifiers
- `metadata` JSON field for channel-specific data

This approach allows:

- Single query interface for all messages
- Consistent threading across channels
- Unified analytics aggregation
- Easy addition of new channels

### 2. Real-time Collaboration

Implemented using Socket.io for:

- Live message updates without polling
- Team presence indicators
- Real-time note editing notifications
- Optimistic UI updates with React Query

Chose Socket.io over WebSockets API for:

- Automatic fallback to long-polling
- Built-in room management
- Better error handling and reconnection

### 3. Message Scheduling System

Built a custom cron-based scheduler instead of external job queues:

- `ScheduledMessage` table stores pending messages
- Cron script (`npm run cron`) checks for due messages
- Processes messages and creates actual `Message` records
- Updates status and error tracking

Benefits:

- No external dependencies (Redis, Bull, etc.)
- Simple deployment model
- Full audit trail in database
- Easy retry and failure handling

### 4. Webhook Orchestration

Centralized webhook handling pattern:

```typescript
// /lib/integrations.ts factory pattern
const sender = createSender('whatsapp');
await sender.send(payload);
```

Features:

- Signature validation for security
- Automatic message normalization
- Error handling and logging
- Channel-specific middleware

### 5. Security Approach

- Environment variables for all secrets
- Webhook signature verification (Twilio, etc.)
- Rate limiting on API routes
- RBAC middleware for protected resources
- Encrypted storage for private notes
- SQL injection prevention via Prisma

## Database Schema

### Entity Relationship Overview

The database consists of 10 main entities:

1. **User**: Authentication and team members
2. **Contact**: Unified contact profiles
3. **Message**: Normalized multi-channel messages
4. **ScheduledMessage**: Future/recurring messages
5. **Note**: Internal collaboration notes
6. **Analytics**: Aggregated metrics
7. **ActivityLog**: Audit trail
8. **Session**: Auth sessions (BetterAuth)
9. **Account**: OAuth accounts (BetterAuth)
10. **Verification**: Email verification tokens

### Key Relationships

- User owns multiple Contacts (1:N)
- Contact has many Messages (1:N)
- Messages are threaded by threadId
- Notes support threading via self-reference
- ScheduledMessages link to Contacts and Users

### ERD Diagram

See [prisma/ERD.md](./prisma/ERD.md) for the complete Mermaid diagram generated from the Prisma schema.

## Integration Comparison

| Channel | Latency | Cost (per 1000) | Reliability | Media Support | Setup Complexity |
|---------|---------|-----------------|-------------|---------------|------------------|
| **SMS** | ~1-3s | $7.50 (US) | 99.9% | MMS only | Low (Twilio trial) |
| **WhatsApp** | ~1-2s | $5.00 | 99.5% | Images, Docs, Video | Medium (Sandbox) |
| **Email** | ~2-5s | $1.00 | 98% | Full attachments | Low (Resend API) |
| **Twitter DM** | ~3-7s | Free | 95% | Images, GIFs | High (OAuth app) |
| **Facebook Messenger** | ~2-5s | Free | 97% | Rich media | High (Page setup) |
| **Voice** | <1s | $0.85/min | 99.9% | Voice only | Medium (Twilio) |

### Key Observations

1. **SMS** remains the most reliable but costliest option
2. **WhatsApp** offers best balance of cost and features
3. **Email** is cheapest but has deliverability challenges
4. **Social channels** are free but require complex OAuth flows
5. **Voice** has lowest latency for real-time communication

### Recommendation for Production

Prioritize WhatsApp and Email for customer outreach:

- WhatsApp for immediate, rich media conversations
- Email for formal communication and documentation
- SMS as fallback for non-WhatsApp users
- Social channels for brand engagement campaigns

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database (local or cloud)
- Twilio account with trial phone number
- (Optional) Google OAuth credentials
- (Optional) Resend API key for email

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/omnireach.git
cd omnireach
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Database Setup

#### Option A: Local PostgreSQL (Docker)

```bash
docker run --name omnireach-db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres
```

#### Option B: Cloud Database (Neon, Supabase)

Sign up for a free tier and get your connection string.

### Step 4: Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required variables:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/omnireach"
BETTER_AUTH_SECRET="your-32-char-secret-key"
BETTER_AUTH_URL="http://localhost:3000"
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"
ENCRYPTION_KEY="your-32-char-encryption-key"
```

### Step 5: Database Migration

```bash
npm run db:push
npm run db:generate
```

### Step 6: Setup Admin User

```bash
npm run setup-admin
```

Follow prompts to create your first admin account.

### Step 7: Seed Demo Data (Optional)

```bash
npm run db:seed
```

### Step 8: Start Development Server

```bash
npm run dev
```

Application will be available at http://localhost:3000

### Step 9: Configure Twilio Webhooks

1. Log into Twilio Console
2. Navigate to your phone number settings
3. Set webhook URL to: `https://your-domain.com/api/webhooks/twilio`
4. For local development, use ngrok:

```bash
ngrok http 3000
# Use the ngrok URL for Twilio webhooks
```

### Step 10: Run Scheduler (Production)

For scheduled messages, run the cron job:

```bash
# Add to crontab or process manager
*/5 * * * * cd /path/to/omnireach && npm run cron
```

## Usage Guide

### Sending Your First Message

1. Log in with your admin credentials
2. Create a contact with verified phone number (Twilio trial requirement)
3. Click "New Message" in the inbox
4. Select channel (SMS/WhatsApp/Email)
5. Compose and send

### Scheduling Automated Messages

1. Open contact profile
2. Click "Schedule Message"
3. Select date/time and channel
4. Enable recurring if needed (e.g., "Follow-up every 3 days")
5. Save template

### Team Collaboration

1. Navigate to contact profile
2. Click "Notes" tab
3. Add note with @username to mention team members
4. Toggle private/public visibility
5. View edit history and threaded replies

### Viewing Analytics

1. Access dashboard from main navigation
2. Filter by date range and channel
3. Export reports as CSV
4. Monitor response times and conversion rates

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Authenticate user
- `GET /api/auth/session` - Get current session
- `POST /api/auth/logout` - End session

### Message Endpoints

- `GET /api/messages` - List messages (filtered by contact/channel)
- `POST /api/messages/send` - Send new message
- `GET /api/messages/:id` - Get message details
- `PATCH /api/messages/:id/status` - Update message status

### Contact Endpoints

- `GET /api/contacts` - List all contacts
- `POST /api/contacts` - Create contact
- `GET /api/contacts/:id` - Get contact profile
- `PATCH /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Archive contact

### Scheduling Endpoints

- `GET /api/scheduled` - List scheduled messages
- `POST /api/scheduled` - Create scheduled message
- `DELETE /api/scheduled/:id` - Cancel scheduled message

### Webhook Endpoints

- `POST /api/webhooks/twilio` - Twilio message status updates
- `POST /api/webhooks/resend` - Email delivery notifications

### Analytics Endpoints

- `GET /api/analytics/overview` - Dashboard metrics
- `GET /api/analytics/channel/:channel` - Channel-specific stats
- `GET /api/analytics/export` - Export data as CSV

## Security Considerations

### Implemented Security Measures

1. **Authentication**
   - BetterAuth with secure session management
   - Password hashing with bcrypt (12 rounds)
   - OAuth 2.0 for Google authentication

2. **Authorization**
   - Role-based access control (RBAC)
   - Middleware protection on API routes
   - Row-level security via Prisma filters

3. **Data Protection**
   - Environment variable isolation
   - Private note encryption at rest
   - Secure webhook signature verification
   - SQL injection prevention via Prisma

4. **API Security**
   - Rate limiting on endpoints
   - CORS configuration
   - Input validation with Zod schemas
   - XSS prevention via React escaping

5. **Secrets Management**
   - Never commit .env files
   - Rotate API keys regularly
   - Use separate credentials for dev/prod
   - Implement webhook IP whitelisting

### Production Checklist

- [ ] Change all default secrets in .env
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure proper CORS origins
- [ ] Set up database backups
- [ ] Implement logging and monitoring
- [ ] Enable rate limiting
- [ ] Review and restrict API permissions
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Configure webhook retry policies
- [ ] Implement data retention policies

## Future Enhancements

### High Priority

1. **AI-Powered Features**
   - Smart reply suggestions
   - Sentiment analysis on messages
   - Automatic contact categorization
   - Intent detection for routing

2. **Advanced Automation**
   - Visual workflow builder
   - Conditional logic in automations
   - A/B testing for message templates
   - Drip campaign management

3. **Enhanced Analytics**
   - Predictive response time analysis
   - Customer lifetime value tracking
   - Channel performance recommendations
   - Custom report builder

### Medium Priority

4. **Additional Integrations**
   - Slack for team notifications
   - HubSpot for CRM sync
   - Zapier for automation
   - Calendly for meeting scheduling

5. **Mobile Application**
   - React Native mobile app
   - Push notifications
   - Offline message queue
   - Voice note support

6. **Collaboration Features**
   - Video call integration
   - Screen sharing
   - File sharing with version control
   - Team chat channels

### Low Priority

7. **Internationalization**
   - Multi-language support
   - Timezone handling
   - Currency localization
   - RTL text support

8. **White-Label Solution**
   - Custom branding
   - Multi-tenant architecture
   - Usage-based billing
   - Admin dashboard for resellers

## Project Structure

```
omnireach/
├── src/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # React components
│   ├── lib/                 # Utility functions and integrations
│   │   ├── auth.ts          # BetterAuth configuration
│   │   ├── prisma.ts        # Database client
│   │   ├── twilio.ts        # Twilio SDK wrapper
│   │   ├── integrations.ts  # Channel factory pattern
│   │   ├── scheduler.ts     # Message scheduling logic
│   │   └── encryption.ts    # Note encryption utilities
│   ├── middleware/          # API middleware (RBAC, etc.)
│   ├── types/               # TypeScript type definitions
│   └── config/              # App configuration
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── ERD.md               # Entity relationship diagram
├── scripts/
│   ├── cron.ts              # Scheduled message processor
│   ├── setup-admin.ts       # Admin account creation
│   └── seed.ts              # Demo data seeder
├── public/                  # Static assets
├── .env.example             # Environment template
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
└── README.md                # This file
```

## Scripts Reference

```bash
# Development
npm run dev              # Start dev server with Socket.io
npm run dev:next         # Start Next.js only (no WebSocket)
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Run migrations
npm run db:push          # Push schema changes
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed demo data

# Quality
npm run lint             # Run ESLint
npm run typecheck        # TypeScript type checking

# Utilities
npm run cron             # Run scheduled message processor
npm run setup-admin      # Create admin account
```

## Contributing

This is an assignment project and not open for external contributions. However, feedback is welcome via issues.

## License

This project is created as part of the Attack Capital technical assignment.

## Support

For questions or issues, please contact the development team or refer to the inline documentation in the codebase.

## Acknowledgments

- Attack Capital for the comprehensive assignment specification
- Twilio for telephony infrastructure
- Next.js and Vercel teams for the excellent framework
- BetterAuth for authentication solution
- Prisma for the elegant ORM

---

Built with Next.js, TypeScript, and PostgreSQL. Designed for scalable multi-channel customer engagement.