/**
 * Schedule Automation Component
 * UI for scheduling follow-ups and recurring messages
 */

'use client';

import { useState } from 'react';
import { Calendar, Clock, Repeat } from 'lucide-react';

interface ScheduleAutomationProps {
  contactId: string;
  contactName: string;
  onScheduled?: () => void;
}

export function ScheduleAutomation({ contactId, contactName, onScheduled }: ScheduleAutomationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    type: 'follow-up' as 'follow-up' | 'recurring',
    channel: 'SMS' as 'SMS' | 'WHATSAPP' | 'EMAIL',
    body: '',
    subject: '',
    daysFromNow: 3,
    recurringPattern: 'weekly',
  });

  const handleSchedule = async () => {
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const payload: any = {
        action: formData.type,
        contactId,
        channel: formData.channel,
        body: formData.body,
        subject: formData.subject,
      };

      if (formData.type === 'follow-up') {
        payload.daysFromNow = formData.daysFromNow;
        payload.templateName = `Follow-up in ${formData.daysFromNow} days`;
      } else {
        payload.recurringPattern = formData.recurringPattern;
        payload.templateName = `${formData.recurringPattern} check-in`;
      }

      const res = await fetch('/api/scheduler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to schedule');
      }

      setSuccess(true);
      setFormData({
        ...formData,
        body: '',
        subject: '',
      });

      setTimeout(() => {
        setIsOpen(false);
        setSuccess(false);
        onScheduled?.();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickTemplates = [
    { label: 'Follow-up in 3 days', days: 3, message: 'Hi! Just following up on our previous conversation. Let me know if you have any questions.' },
    { label: 'Follow-up in 1 week', days: 7, message: 'Hope you\'re doing well! Wanted to check in and see if you need any assistance.' },
    { label: 'Follow-up in 2 weeks', days: 14, message: 'Hi there! It\'s been a couple of weeks. Just wanted to reach out and see how things are going.' },
  ];

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
      >
        <Calendar className="w-4 h-4" />
        Schedule Automation
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Schedule Automation for {contactName}
                </h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md text-sm">
                  ✓ Message scheduled successfully!
                </div>
              )}

              {/* Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Automation Type
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setFormData({ ...formData, type: 'follow-up' })}
                    className={`p-4 border-2 rounded-lg transition-colors ${formData.type === 'follow-up'
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <Clock className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                    <div className="font-medium">Follow-up</div>
                    <div className="text-xs text-gray-600">One-time scheduled message</div>
                  </button>
                  <button
                    onClick={() => setFormData({ ...formData, type: 'recurring' })}
                    className={`p-4 border-2 rounded-lg transition-colors ${formData.type === 'recurring'
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <Repeat className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                    <div className="font-medium">Recurring</div>
                    <div className="text-xs text-gray-600">Repeating message</div>
                  </button>
                </div>
              </div>

              {/* Channel Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Channel
                </label>
                <select
                  value={formData.channel}
                  onChange={(e) => setFormData({ ...formData, channel: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="SMS">📱 SMS</option>
                  <option value="WHATSAPP">💬 WhatsApp</option>
                  <option value="EMAIL">📧 Email</option>
                </select>
              </div>

              {/* Quick Templates */}
              {formData.type === 'follow-up' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick Templates
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {quickTemplates.map((template, idx) => (
                      <button
                        key={idx}
                        onClick={() => setFormData({
                          ...formData,
                          daysFromNow: template.days,
                          body: template.message,
                        })}
                        className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition-colors"
                      >
                        {template.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Timing */}
              {formData.type === 'follow-up' ? (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Send in how many days?
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={formData.daysFromNow}
                    onChange={(e) => setFormData({ ...formData, daysFromNow: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Will be sent on: {new Date(Date.now() + formData.daysFromNow * 24 * 60 * 60 * 1000).toLocaleDateString()}
                  </p>
                </div>
              ) : (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recurring Pattern
                  </label>
                  <select
                    value={formData.recurringPattern}
                    onChange={(e) => setFormData({ ...formData, recurringPattern: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              )}

              {/* Subject (for email) */}
              {formData.channel === 'EMAIL' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Email subject"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              )}

              {/* Message Body */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  placeholder="Type your message..."
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.body.length} characters
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSchedule}
                  disabled={loading || !formData.body.trim()}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Scheduling...' : 'Schedule Message'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
