/**
 * Contact Modal Component
 * Modal with history timeline, notes section, and quick actions
 */

'use client';

import { useState, useEffect } from 'react';
import { X, Phone, MessageSquare, Mail, Send } from 'lucide-react';
import Link from 'next/link';

interface ContactModalProps {
  contactId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ContactModal({ contactId, isOpen, onClose }: ContactModalProps) {
  const [contact, setContact] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'messages' | 'notes'>('messages');
  const [newNote, setNewNote] = useState('');
  const [isPrivateNote, setIsPrivateNote] = useState(false);

  useEffect(() => {
    if (isOpen && contactId) {
      fetchContactDetails();
    }
  }, [isOpen, contactId]);

  const fetchContactDetails = async () => {
    setLoading(true);
    try {
      // Fetch contact
      const contactRes = await fetch(`/api/contacts/${contactId}`);
      if (contactRes.ok) {
        const contactData = await contactRes.json();
        setContact(contactData.contact);
      }

      // Fetch messages
      const messagesRes = await fetch(`/api/messages/fetch?contactId=${contactId}&limit=1000`);
      if (messagesRes.ok) {
        const messagesData = await messagesRes.json();
        setMessages(messagesData.data || messagesData.messages || []);
      }

      // Fetch notes
      const notesRes = await fetch(`/api/notes?contactId=${contactId}`);
      if (notesRes.ok) {
        const notesData = await notesRes.json();
        setNotes(notesData.notes || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactId,
          content: newNote,
          isPrivate: isPrivateNote,
        }),
      });

      if (res.ok) {
        setNewNote('');
        setIsPrivateNote(false);
        fetchContactDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {contact ? (contact.name || 'U').charAt(0).toUpperCase() : '?'}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {contact?.name || 'Loading...'}
                </h2>
                <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                  {contact?.email && <span>📧 {contact.email}</span>}
                  {contact?.phone && <span>📱 {contact.phone}</span>}
                  {contact?.whatsapp && <span>💬 {contact.whatsapp}</span>}
                </div>
                {contact?.tags && contact.tags.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {contact.tags.map((tag: string, idx: number) => (
                      <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-2"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 mt-4">
            <Link
              href={`/compose?contactId=${contactId}&channel=SMS`}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              <MessageSquare className="w-4 h-4" />
              SMS
            </Link>
            <Link
              href={`/compose?contactId=${contactId}&channel=WHATSAPP`}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
            >
              <Send className="w-4 h-4" />
              WhatsApp
            </Link>
            <Link
              href={`/compose?contactId=${contactId}&channel=EMAIL`}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm"
            >
              <Mail className="w-4 h-4" />
              Email
            </Link>
            {contact?.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
              >
                <Phone className="w-4 h-4" />
                Call
              </a>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('messages')}
              className={`py-3 border-b-2 font-medium transition-colors ${
                activeTab === 'messages'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Messages ({messages.length})
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`py-3 border-b-2 font-medium transition-colors ${
                activeTab === 'notes'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Notes ({notes.length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : activeTab === 'messages' ? (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">History Timeline</h3>
              {messages.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No messages yet</p>
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                  
                  <div className="space-y-6">
                    {messages.map((message) => (
                      <div key={message.id} className="relative pl-16">
                        {/* Timeline dot */}
                        <div className={`absolute left-6 w-5 h-5 rounded-full border-4 border-white ${
                          message.direction === 'INBOUND' ? 'bg-green-500' : 'bg-blue-500'
                        }`}></div>
                        
                        <div className={`p-4 rounded-lg ${
                          message.direction === 'INBOUND'
                            ? 'bg-gray-50 border-l-4 border-green-500'
                            : 'bg-blue-50 border-l-4 border-blue-500'
                        }`}>
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                message.channel === 'SMS' ? 'bg-blue-100 text-blue-700' :
                                message.channel === 'WHATSAPP' ? 'bg-green-100 text-green-700' :
                                message.channel === 'EMAIL' ? 'bg-purple-100 text-purple-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {message.channel}
                              </span>
                              <span className="text-xs font-medium text-gray-600">
                                {message.direction === 'INBOUND' ? '← Received' : '→ Sent'}
                              </span>
                            </div>
                            <span className="text-xs text-gray-500">
                              {new Date(message.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-gray-900 whitespace-pre-wrap">{message.body}</p>
                          {message.subject && (
                            <p className="text-sm font-medium text-gray-700 mt-2">
                              Subject: {message.subject}
                            </p>
                          )}
                          <div className="mt-2 text-xs text-gray-500">
                            Status: <span className={`font-medium ${
                              message.status === 'DELIVERED' ? 'text-green-600' :
                              message.status === 'FAILED' ? 'text-red-600' :
                              'text-gray-600'
                            }`}>{message.status}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
              
              {/* Add Note */}
              <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note... (Use @username to mention team members)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
                <div className="mt-3 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={isPrivateNote}
                      onChange={(e) => setIsPrivateNote(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span>🔒 Private note (only visible to you)</span>
                  </label>
                  <button
                    onClick={handleAddNote}
                    disabled={!newNote.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Note
                  </button>
                </div>
              </div>

              {/* Notes List */}
              {notes.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No notes yet</p>
              ) : (
                <div className="space-y-4">
                  {notes.map((note) => (
                    <div key={note.id} className={`rounded-lg p-4 ${
                      note.isPrivate 
                        ? 'bg-yellow-50 border-l-4 border-yellow-500' 
                        : 'bg-white border-l-4 border-blue-500 shadow-sm'
                    }`}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {(note.author?.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {note.author?.name || 'Unknown'}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(note.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        {note.isPrivate && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full flex items-center gap-1">
                            🔒 Private
                          </span>
                        )}
                      </div>
                      <p className="text-gray-900 whitespace-pre-wrap">{note.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <Link
              href={`/contacts/${contactId}`}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View Full Details →
            </Link>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
