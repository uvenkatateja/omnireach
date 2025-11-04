'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface MessageComposerProps {
  onSendMessage: (data: {
    channel: string;
    recipient: string;
    message: string;
  }) => Promise<void>;
  defaultChannel?: string;
  defaultRecipient?: string;
}

const CHANNELS = [
  { id: 'SMS', name: 'SMS', icon: '📱', color: 'blue' },
  { id: 'WHATSAPP', name: 'WhatsApp', icon: '💬', color: 'green' },
  { id: 'EMAIL', name: 'Email', icon: '📧', color: 'purple' },
  { id: 'TWITTER', name: 'Twitter DM', icon: '🐦', color: 'sky' },
];

export default function MessageComposer({
  onSendMessage,
  defaultChannel = 'SMS',
  defaultRecipient = '',
}: MessageComposerProps) {
  const [channel, setChannel] = useState(defaultChannel);
  const [recipient, setRecipient] = useState(defaultRecipient);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!recipient.trim()) {
      setError('Please enter a recipient');
      return;
    }

    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    setSending(true);

    try {
      await onSendMessage({ channel, recipient, message });
      setSuccess(true);
      setMessage('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const getRecipientPlaceholder = () => {
    switch (channel) {
      case 'SMS':
      case 'WHATSAPP':
        return '+1234567890';
      case 'EMAIL':
        return 'contact@example.com';
      case 'TWITTER':
        return '@username or Twitter User ID';
      default:
        return 'Enter recipient';
    }
  };

  const getRecipientLabel = () => {
    switch (channel) {
      case 'SMS':
        return 'Phone Number';
      case 'WHATSAPP':
        return 'WhatsApp Number';
      case 'EMAIL':
        return 'Email Address';
      case 'TWITTER':
        return 'Twitter Username or ID';
      default:
        return 'Recipient';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md p-6"
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Send Message</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Channel Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Channel
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {CHANNELS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setChannel(ch.id)}
                className={`
                  p-4 rounded-lg border-2 transition-all
                  ${
                    channel === ch.id
                      ? `border-${ch.color}-500 bg-${ch.color}-50 ring-2 ring-${ch.color}-200`
                      : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="text-2xl mb-1">{ch.icon}</div>
                <div className="text-sm font-medium text-gray-900">{ch.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Recipient Input */}
        <div>
          <label htmlFor="recipient" className="block text-sm font-medium text-gray-700 mb-2">
            {getRecipientLabel()}
          </label>
          <input
            type="text"
            id="recipient"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder={getRecipientPlaceholder()}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={sending}
          />
        </div>

        {/* Message Input */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            Message
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            placeholder="Type your message here..."
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            disabled={sending}
          />
          <div className="mt-2 text-sm text-gray-500">
            {message.length} characters
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md"
          >
            {error}
          </motion.div>
        )}

        {/* Success Message */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md"
          >
            Message sent successfully! ✓
          </motion.div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={sending}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {sending ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sending...
            </span>
          ) : (
            `Send via ${CHANNELS.find((ch) => ch.id === channel)?.name || 'Channel'}`
          )}
        </button>
      </form>
    </motion.div>
  );
}
