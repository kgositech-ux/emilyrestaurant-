import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import type { ChatMessageRecord, ChatThreadRecord } from '../types';
import { FIELD_LIMITS, formatRelativeDate } from '../utils/crmLogic';

interface LiveChatSectionProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  currentUid: string | null;
  threads: ChatThreadRecord[];
  activeThreadId: string | null;
  messages: ChatMessageRecord[];
  onSelectThread: (threadId: string) => void;
  onStartThread: (subject: string, firstMessage: string) => Promise<void>;
  onSendMessage: (threadId: string, body: string) => Promise<void>;
  onToggleThreadStatus: (threadId: string, nextStatus: 'Open' | 'Resolved') => Promise<void>;
  onSignIn: () => void;
}

export const LiveChatSection: React.FC<LiveChatSectionProps> = ({
  isAuthenticated,
  isAdmin,
  currentUid,
  threads,
  activeThreadId,
  messages,
  onSelectThread,
  onStartThread,
  onSendMessage,
  onToggleThreadStatus,
  onSignIn,
}) => {
  const [subject, setSubject] = useState('Table & Tasting Menu Inquiry');
  const [draftBody, setDraftBody] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0] || null;

  const handleCreateOrSend = async (e: React.FormEvent) => {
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

  if (!isAuthenticated) {
    return (
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-white border border-[#E5E3DD] rounded-xl p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h1 className="font-editorial text-3xl font-semibold text-[#161816]">
              Emily Restaurant Live Concierge
            </h1>
            <p className="text-sm text-[#575B56] leading-relaxed">
              Sign in with your Google account to message our dining room host team in real time
              for reservations, dietary accommodations, and private dining events.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
          >
            Sign In with Google to Chat
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1B4D3E]">Real-Time Firestore Messaging</p>
          <h1 className="font-editorial text-4xl font-semibold text-[#161816]">
            {isAdmin ? 'Guest Concierge Inbox' : 'Live Concierge Chat'}
          </h1>
        </div>
        {activeThread && isAdmin && (
          <button
            type="button"
            onClick={() =>
              onToggleThreadStatus(
                activeThread.id,
                activeThread.status === 'Open' ? 'Resolved' : 'Open'
              )
            }
            className="px-4 py-2 text-xs font-medium bg-white border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-colors cursor-pointer"
          >
            {activeThread.status === 'Open' ? 'Mark Conversation Resolved' : 'Reopen Conversation'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[520px]">
        {/* Thread list */}
        <aside className="lg:col-span-4 bg-white border border-[#E5E3DD] rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E5E3DD] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#161816]">
              {isAdmin ? `Conversations (${threads.length})` : 'Your Thread'}
            </h2>
          </div>

          <div className="divide-y divide-[#E5E3DD] flex-1 overflow-y-auto">
            {threads.length === 0 ? (
              <div className="p-6 text-xs text-[#575B56] space-y-2">
                <p className="font-medium text-[#161816]">No active conversation yet</p>
                <p>Send your first message on the right to start a live chat with Emily Restaurant.</p>
              </div>
            ) : (
              threads.map((thread) => {
                const selected = activeThread?.id === thread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => onSelectThread(thread.id)}
                    className={`w-full text-left px-5 py-4 space-y-1 transition-colors cursor-pointer ${
                      selected ? 'bg-[#1B4D3E]/8' : 'hover:bg-[#FAF9F7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#161816] truncate">
                        {thread.userName}
                      </span>
                      <span className="text-[11px] text-[#575B56] tabular-nums shrink-0">
                        {formatRelativeDate(thread.updatedAtMs)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#1B4D3E] truncate">{thread.subject}</p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-[#575B56] truncate">
                        {thread.lastMessage || 'New thread'}
                      </p>
                      <span className="text-[11px] text-[#575B56] shrink-0">{thread.status}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active chat panel */}
        <div className="lg:col-span-8 bg-white border border-[#E5E3DD] rounded-xl flex flex-col overflow-hidden">
          {activeThread ? (
            <>
              <div className="px-6 py-4 border-b border-[#E5E3DD] flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#161816]">{activeThread.subject}</h2>
                  <p className="text-xs text-[#575B56]">
                    {activeThread.userName} · {activeThread.userEmail} · Status: {activeThread.status}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[380px] bg-[#FAF9F7]/50">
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
                        <div className="text-[11px] text-[#575B56] mb-1">
                          {msg.senderName} ({msg.senderRole === 'admin' ? 'Host Team' : 'Guest'}) ·{' '}
                          <span className="tabular-nums">{formatRelativeDate(msg.createdAtMs)}</span>
                        </div>
                        <div
                          className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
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
              </div>
            </>
          ) : (
            <div className="p-6 border-b border-[#E5E3DD] space-y-3 bg-[#FAF9F7]/50 flex-1">
              <h2 className="text-base font-semibold text-[#161816]">Start a New Conversation</h2>
              <p className="text-xs text-[#575B56]">
                Ask about tonight&apos;s tasting menu, wine pairings, or private dining dates.
              </p>
              <div className="space-y-1.5 max-w-md pt-2">
                <label htmlFor="chat-subject" className="block text-xs font-medium text-[#161816]">
                  Topic
                </label>
                <input
                  id="chat-subject"
                  type="text"
                  maxLength={FIELD_LIMITS.chatSubjectMax}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                />
              </div>
            </div>
          )}

          <form onSubmit={handleCreateOrSend} className="p-4 border-t border-[#E5E3DD] bg-white space-y-2">
            {activeThread?.status === 'Resolved' && !isAdmin ? (
              <p className="text-xs text-[#575B56]">
                This conversation has been marked resolved by our concierge team.
              </p>
            ) : (
              <>
                {errorMsg && <p className="text-xs text-[#B91C1C]">{errorMsg}</p>}
                <div className="flex items-center gap-3">
                  <label htmlFor="chat-message-input" className="sr-only">
                    Write a message
                  </label>
                  <input
                    id="chat-message-input"
                    type="text"
                    maxLength={FIELD_LIMITS.chatBodyMax}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    placeholder="Write a message to Emily Restaurant concierge..."
                    className="flex-1 px-4 py-2.5 text-sm bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    {sending ? 'Sending...' : 'Send'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
