import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Maximize2, MessageSquare, Send, X } from 'lucide-react';
import type { ChatMessageRecord, ChatThreadRecord } from '../types';
import {
  FIELD_LIMITS,
  RESTAURANT_CONTACT,
  formatRelativeDate,
} from '../utils/crmLogic';

interface FloatingChatWidgetProps {
  visible: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  currentUid: string | null;
  threads: ChatThreadRecord[];
  activeThreadId: string | null;
  messages: ChatMessageRecord[];
  onSelectThread: (threadId: string) => void;
  onStartThread: (subject: string, firstMessage: string) => Promise<void>;
  onSendMessage: (threadId: string, body: string) => Promise<void>;
  onSignIn: () => void;
  onOpenFullChat: () => void;
}

export const FloatingChatWidget: React.FC<FloatingChatWidgetProps> = ({
  visible,
  isAuthenticated,
  isAdmin,
  currentUid,
  threads,
  activeThreadId,
  messages,
  onSelectThread,
  onStartThread,
  onSendMessage,
  onSignIn,
  onOpenFullChat,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [subject, setSubject] = useState('Table & Tasting Menu Inquiry');
  const [draftBody, setDraftBody] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0] || null;
  const unreadCount = isAdmin
    ? threads.filter((t) => t.unreadByAdmin && t.status === 'Open').length
    : 0;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length]);

  if (!visible) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = draftBody.trim();
    if (!trimmed || trimmed.length > FIELD_LIMITS.chatBodyMax) {
      setErrorMsg(`Message must be between 1 and ${FIELD_LIMITS.chatBodyMax} characters.`);
      return;
    }

    setSending(true);
    try {
      if (!activeThread) {
        const cleanSubject = subject.trim() || 'Guest Concierge Inquiry';
        await onStartThread(cleanSubject.slice(0, FIELD_LIMITS.chatSubjectMax), trimmed);
      } else {
        await onSendMessage(activeThread.id, trimmed);
      }
      setDraftBody('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-5 left-5 z-50">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-label="Open floating Live Chat widget"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4D3E] text-white text-xs font-medium shadow-md border border-[#143A2F]/40 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:bg-[#143A2F] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Live Chat</span>
          {unreadCount > 0 && (
            <span className="font-mono tabular-nums text-[11px] opacity-90">
              · {unreadCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Floating Live Chat"
      className="fixed bottom-5 left-5 z-50 w-[min(360px,calc(100vw-2.5rem))] bg-white/95 backdrop-blur-md border border-[#E5E3DD] rounded-2xl shadow-xl overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="bg-[#1B4D3E] text-white px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">Emily Live Concierge</p>
          <p className="text-[11px] text-white/80 truncate">
            Menlo Park · Real-time host desk
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Open full Live Chat view"
            title="Expand to full Live Chat"
            onClick={() => {
              setIsOpen(false);
              onOpenFullChat();
            }}
            className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Close floating Live Chat widget"
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body */}
      {!isAuthenticated ? (
        <div className="p-5 space-y-4 bg-[#FAF9F7]/70">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-[#161816]">
              Chat with Emily Restaurant
            </p>
            <p className="text-xs text-[#575B56] leading-relaxed">
              Sign in with Google to message our dining room concierge live for reservations,
              dietary requests, or private events.
            </p>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={onSignIn}
              className="w-full px-4 py-2.5 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 cursor-pointer"
            >
              Sign Up / Log In to Chat
            </button>
            <a
              href={RESTAURANT_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#161816] bg-white border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-colors"
            >
              <span>WhatsApp {RESTAURANT_CONTACT.phoneDisplay}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <>
          {isAdmin && threads.length > 0 && (
            <div className="px-3.5 py-2.5 border-b border-[#E5E3DD] bg-[#F3F2EF]/60">
              <label htmlFor="floating-chat-thread" className="sr-only">
                Select guest conversation
              </label>
              <select
                id="floating-chat-thread"
                value={activeThread?.id || ''}
                onChange={(e) => onSelectThread(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5E3DD] rounded-lg text-[#161816] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25"
              >
                {threads.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.userName} · {t.subject} ({t.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeThread ? (
            <div className="p-3.5 space-y-3 overflow-y-auto max-h-64 min-h-[190px] bg-[#FAF9F7]/70">
              {messages.length === 0 ? (
                <p className="text-xs text-[#575B56]">Waiting for messages...</p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderUid === currentUid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-[#575B56] mb-1">
                        {msg.senderName} ·{' '}
                        <span className="tabular-nums">{formatRelativeDate(msg.createdAtMs)}</span>
                      </span>
                      <div
                        className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                          isMine
                            ? 'bg-[#1B4D3E] text-white'
                            : 'bg-white border border-[#E5E3DD] text-[#161816]'
                        }`}
                      >
                        {msg.body}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="p-4 space-y-2.5 bg-[#FAF9F7]/70">
              <p className="text-xs font-semibold text-[#161816]">Start a New Conversation</p>
              <div className="space-y-1">
                <label htmlFor="floating-chat-subject" className="block text-[11px] text-[#575B56]">
                  Topic
                </label>
                <input
                  id="floating-chat-subject"
                  type="text"
                  maxLength={FIELD_LIMITS.chatSubjectMax}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-3 border-t border-[#E5E3DD] bg-white space-y-2">
            {activeThread?.status === 'Resolved' && !isAdmin ? (
              <p className="text-xs text-[#575B56]">
                This conversation has been marked resolved by our concierge team.
              </p>
            ) : (
              <>
                {errorMsg && <p className="text-[11px] text-[#B91C1C]">{errorMsg}</p>}
                <div className="flex items-center gap-2">
                  <label htmlFor="floating-chat-input" className="sr-only">
                    Write a message
                  </label>
                  <input
                    id="floating-chat-input"
                    type="text"
                    maxLength={FIELD_LIMITS.chatBodyMax}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    placeholder="Ask our concierge..."
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    aria-label="Send message"
                    className="inline-flex items-center justify-center p-2 bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </form>
        </>
      )}
    </aside>
  );
};
