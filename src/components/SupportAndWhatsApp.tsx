import { MessageSquare, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { BRAND_INFO } from '../data/brandData.ts';

interface SupportMessage {
  id: number;
  sender_name: string;
  sender_role: 'visitor' | 'admin';
  message: string;
  created_at: string;
}

export function SupportAndWhatsApp() {
  const { user } = useApp();
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [input, setInput] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [sending, setSending] = useState(false);

  const [sessionId] = useState(() => {
    const existing = localStorage.getItem('egrothix_chat_session');
    if (existing) return existing;
    const created = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('egrothix_chat_session', created);
    return created;
  });

  useEffect(() => {
    if (!chatOpen) return;
    fetch(`/api/support/messages?sessionId=${encodeURIComponent(sessionId)}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      })
      .catch(() => {});
  }, [chatOpen, sessionId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/support/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          sessionId,
          senderName: user?.name || senderName || 'Visitor',
          senderEmail: user?.email || senderEmail || '',
          message: input.trim(),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setMessages((prev) => [...prev, created]);
        setInput('');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Compact Floating Action Buttons (respects <=15% mobile sticky cap) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5">
        <a
          href={`${BRAND_INFO.whatsappBase}?text=${encodeURIComponent('Hello EGrothix, I would like to discuss a project.')}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact EGrothix on WhatsApp"
          className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#032805] text-[#F4EFE6] border border-[#D4AB6E]/40 shadow-md hover:bg-[#053D08] active:scale-95 transition-all"
        >
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          aria-label="Open Support Desk"
          className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] border border-[#D4AB6E]/40 shadow-md hover:opacity-95 active:scale-95 transition-all"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Support</span>
        </button>
      </div>

      {/* Live Support Desk Panel with Elastic Spring Momentum */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{
              type: 'spring',
              damping: 26,
              stiffness: 350,
              mass: 0.8,
            }}
            className="fixed bottom-16 right-4 z-50 w-[calc(100vw-2rem)] sm:w-96 border border-[#E6DFD3] dark:border-[#2C2621] bg-[#FAF8F5] dark:bg-[#141210] shadow-2xl flex flex-col max-h-[75vh] origin-bottom-right overflow-hidden"
          >
            <div className="px-4 py-3 bg-[#2A0202] text-[#F4EFE6] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">EGrothix Strategy & Support Desk</h3>
                <p className="text-xs text-[#D4AB6E]">Mon–Sat · 10:00 AM – 7:00 PM IST</p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close support panel"
                className="p-1 text-[#F4EFE6]/80 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3 text-sm">
              <div className="p-3 bg-[#F4F0E8] dark:bg-[#1C1916] border border-[#E6DFD3] dark:border-[#2C2621] text-xs text-[#5C534A] dark:text-[#B8AFA3]">
                Send a message to our team. Messages are saved to your session and answered by an EGrothix strategist, or
                you can reach us immediately on{' '}
                <a
                  href={BRAND_INFO.whatsappBase}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#2A0202] dark:text-[#D4AB6E]"
                >
                  WhatsApp ({BRAND_INFO.phoneDisplay})
                </a>
                .
              </div>

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-3 max-w-[85%] ${
                    m.sender_role === 'admin'
                      ? 'bg-[#2A0202] text-[#F4EFE6] mr-auto'
                      : 'bg-[#F4F0E8] dark:bg-[#1F1B18] text-[#1A1614] dark:text-[#F4EFE6] ml-auto border border-[#E6DFD3] dark:border-[#2C2621]'
                  }`}
                >
                  <div className="text-[11px] opacity-75 mb-1">{m.sender_name}</div>
                  <div>{m.message}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-[#E6DFD3] dark:border-[#26211D] space-y-2">
              {!user && messages.length === 0 && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621]"
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="Write your message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm bg-white dark:bg-[#0B0A09] border border-[#E6DFD3] dark:border-[#2C2621] focus:outline-none focus:border-[#D4AB6E]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  aria-label="Send message"
                  className="p-2.5 bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614] disabled:opacity-50 active:scale-95 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
